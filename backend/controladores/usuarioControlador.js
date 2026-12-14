import { Usuario } from '../modelos/index.js';
import { encriptarPassword } from '../utilidades/password.js';

const publico = (u) => ({
  id: u.id,
  nombre: u.nombre,
  email: u.email,
  rol: u.rol,
  meseroAsignado: u.meseroAsignado,
  estado: u.estado,
  bloqueado: Boolean(u.bloqueadoHasta && u.bloqueadoHasta > new Date()),
});

export const obtUsuarios = async (req, res) => {
  const { estado = 'activos' } = req.query;
  const where = estado === 'todos' ? {} : { estado: estado !== 'eliminados' };
  const usuarios = await Usuario.findAll({ where, order: [['id', 'ASC']] });
  res.json(usuarios.map(publico));
};

export const insertaUsuario = async (req, res) => {
  const { nombre, email, password, rol, meseroAsignado } = req.body;
  if (await Usuario.findOne({ where: { email } })) {
    return res.status(409).json({ mensaje: 'Ya existe una cuenta con ese correo' });
  }
  const usuario = await Usuario.create({
    nombre, email, rol,
    meseroAsignado: rol === 'mesero' ? meseroAsignado : null,
    password: await encriptarPassword(password),
  });
  res.status(201).json(publico(usuario));
};

export const actualizaUsuario = async (req, res) => {
  const usuario = await Usuario.findOne({ where: { id: req.params.id, estado: true } });
  if (!usuario) return res.status(404).json({ mensaje: 'Usuario no encontrado' });

  const { nombre, email, password, rol, meseroAsignado } = req.body;

  if (rol && rol !== 'admin' && usuario.id === req.usuario.id) {
    return res.status(400).json({ mensaje: 'No puedes quitarte tu propio rol de administrador' });
  }
  if (email && email !== usuario.email && (await Usuario.findOne({ where: { email } }))) {
    return res.status(409).json({ mensaje: 'Ya existe una cuenta con ese correo' });
  }

  if (nombre) usuario.nombre = nombre;
  if (email) usuario.email = email;
  if (rol) usuario.rol = rol;
  if (usuario.rol !== 'mesero') usuario.meseroAsignado = null;
  else if (meseroAsignado) usuario.meseroAsignado = meseroAsignado;
  if (usuario.rol === 'mesero' && !usuario.meseroAsignado) {
    return res.status(400).json({ mensaje: 'Un usuario mesero necesita un mesero asignado' });
  }
  if (password) usuario.password = await encriptarPassword(password);
  await usuario.save();
  res.json(publico(usuario));
};

export const eliminaUsuario = async (req, res) => {
  const usuario = await Usuario.findOne({ where: { id: req.params.id, estado: true } });
  if (!usuario) return res.status(404).json({ mensaje: 'Usuario no encontrado' });
  if (usuario.id === req.usuario.id) {
    return res.status(400).json({ mensaje: 'No puedes eliminar tu propia cuenta' });
  }
  await usuario.update({ estado: false });
  res.json({ mensaje: 'Usuario eliminado', usuario: publico(usuario) });
};

export const restauraUsuario = async (req, res) => {
  const usuario = await Usuario.findOne({ where: { id: req.params.id, estado: false } });
  if (!usuario) return res.status(404).json({ mensaje: 'Usuario eliminado no encontrado' });
  await usuario.update({ estado: true });
  res.json({ mensaje: 'Usuario restaurado', usuario: publico(usuario) });
};

export const desbloqueaUsuario = async (req, res) => {
  const usuario = await Usuario.findOne({ where: { id: req.params.id, estado: true } });
  if (!usuario) return res.status(404).json({ mensaje: 'Usuario no encontrado' });
  await usuario.update({ intentosFallidos: 0, bloqueadoHasta: null });
  res.json({ mensaje: 'Usuario desbloqueado', usuario: publico(usuario) });
};
