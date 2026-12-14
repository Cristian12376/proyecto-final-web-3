import { Op } from 'sequelize';
import { Reserva } from '../modelos/index.js';
import { fechaLocal } from '../utilidades/fechas.js';
import { ZONAS } from '../config/catalogo.js';

const esPersonal = (usuario) => ['admin', 'mesero'].includes(usuario.rol);

const esDeSuAgenda = (usuario, reserva) =>
  usuario.rol === 'admin' || (usuario.rol === 'mesero' && reserva.mesero === usuario.meseroAsignado);

const CAMPOS = ['nombreCliente', 'telefono', 'correo', 'zona', 'personas', 'mesero', 'fecha', 'hora', 'mensaje', 'estadoReserva'];
const filtrarCampos = (body) => {
  const datos = {};
  CAMPOS.forEach((c) => body[c] !== undefined && (datos[c] = body[c]));
  if (datos.mesero === '') datos.mesero = null;
  return datos;
};

async function hayConflicto({ zona, fecha, hora, excluirId }) {
  const capacidad = ZONAS.find((z) => z.nombre === zona)?.mesas;
  if (!capacidad) return false;
  const where = { zona, fecha, hora, estado: true, estadoReserva: { [Op.ne]: 'cancelada' } };
  if (excluirId) where.id = { [Op.ne]: excluirId };
  return (await Reserva.count({ where })) >= capacidad;
}

export const obtReservas = async (req, res) => {
  const where = { estado: true };
  const { fecha, estadoReserva, mesero } = req.query;
  if (fecha) where.fecha = fecha;
  if (estadoReserva) where.estadoReserva = estadoReserva;

  if (req.usuario.rol === 'cliente') {
    where.usuarioId = req.usuario.id;
  } else if (req.usuario.rol === 'mesero') {
    if (req.usuario.meseroAsignado) where.mesero = req.usuario.meseroAsignado;
    else where.id = -1;
  } else if (mesero) {
    where.mesero = mesero;
  }

  const reservas = await Reserva.findAll({ where, order: [['fecha', 'DESC'], ['hora', 'DESC']] });
  res.json(reservas);
};

export const obtReserva = async (req, res) => {
  const reserva = await Reserva.findOne({ where: { id: req.params.id, estado: true } });
  if (!reserva) return res.status(404).json({ mensaje: 'Reserva no encontrada' });
  if (req.usuario.rol === 'cliente' && reserva.usuarioId !== req.usuario.id) {
    return res.status(403).json({ mensaje: 'Esta reserva no te pertenece' });
  }
  if (req.usuario.rol === 'mesero' && !esDeSuAgenda(req.usuario, reserva)) {
    return res.status(403).json({ mensaje: 'Esta reserva no es de tu agenda' });
  }
  res.json(reserva);
};

export const insertaReserva = async (req, res) => {
  const datos = filtrarCampos(req.body);
  datos.estadoReserva = 'pendiente';
  datos.usuarioId = req.usuario.id;
  if (req.usuario.rol === 'mesero') {
    if (!req.usuario.meseroAsignado) return res.status(403).json({ mensaje: 'Tu usuario no tiene mesero asignado' });
    datos.mesero = req.usuario.meseroAsignado;
  }

  if (await hayConflicto(datos)) {
    return res.status(409).json({ mensaje: `La zona ${datos.zona} ya está llena a esa hora. Elige otro horario` });
  }
  const reserva = await Reserva.create(datos);
  res.status(201).json(reserva);
};

export const actualizaReserva = async (req, res) => {
  const reserva = await Reserva.findOne({ where: { id: req.params.id, estado: true } });
  if (!reserva) return res.status(404).json({ mensaje: 'Reserva no encontrada' });

  const datos = filtrarCampos(req.body);

  if (req.usuario.rol === 'mesero') {
    if (!esDeSuAgenda(req.usuario, reserva)) {
      return res.status(403).json({ mensaje: 'Esta reserva no es de tu agenda' });
    }
    if (datos.mesero !== undefined && datos.mesero !== req.usuario.meseroAsignado) {
      return res.status(403).json({ mensaje: 'No puedes reasignar la reserva a otro mesero' });
    }
  }

  if (!esPersonal(req.usuario)) {
    if (reserva.usuarioId !== req.usuario.id) {
      return res.status(403).json({ mensaje: 'Esta reserva no te pertenece' });
    }
    if (datos.estadoReserva && datos.estadoReserva !== reserva.estadoReserva && datos.estadoReserva !== 'cancelada') {
      return res.status(403).json({ mensaje: 'Solo puedes cancelar tu reserva' });
    }
    if (datos.estadoReserva === 'cancelada' && reserva.estadoReserva === 'completada') {
      return res.status(403).json({ mensaje: 'No puedes cancelar una reserva ya completada' });
    }
    const { estadoReserva, ...resto } = datos;
    const soloCancela = Object.keys(resto).length === 0;
    if (!soloCancela && reserva.estadoReserva !== 'pendiente') {
      return res.status(403).json({ mensaje: 'Solo puedes modificar reservas pendientes' });
    }
  }

  if (datos.fecha && datos.fecha !== reserva.fecha && datos.fecha < fechaLocal()) {
    return res.status(400).json({ mensaje: 'La fecha no puede ser anterior a hoy' });
  }

  const final = { ...reserva.toJSON(), ...datos };
  const seraActiva = final.estadoReserva !== 'cancelada';
  if (seraActiva && (await hayConflicto({ zona: final.zona, fecha: final.fecha, hora: final.hora, excluirId: reserva.id }))) {
    return res.status(409).json({ mensaje: `La zona ${final.zona} ya está llena a esa hora` });
  }

  await reserva.update(datos);
  res.json(reserva);
};

export const eliminaReserva = async (req, res) => {
  const reserva = await Reserva.findOne({ where: { id: req.params.id, estado: true } });
  if (!reserva) return res.status(404).json({ mensaje: 'Reserva no encontrada' });
  if (req.usuario.rol === 'cliente' && reserva.usuarioId !== req.usuario.id) {
    return res.status(403).json({ mensaje: 'Esta reserva no te pertenece' });
  }
  if (req.usuario.rol === 'mesero' && !esDeSuAgenda(req.usuario, reserva)) {
    return res.status(403).json({ mensaje: 'Esta reserva no es de tu agenda' });
  }
  await reserva.update({ estado: false });
  res.json({ mensaje: 'Reserva eliminada', reserva });
};
