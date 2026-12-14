
import { Reserva, Usuario, Plato } from '../modelos/index.js';
import { ZONAS, ESTADOS_RESERVA } from '../config/catalogo.js';
import { alcanceMesero } from '../utilidades/alcance.js';
import { fechaLocal } from '../utilidades/fechas.js';
export const obtEstadisticas = async (req, res) => {
  const alcance = alcanceMesero(req.usuario, req.query.mesero);
  const where = { estado: true };
  if (alcance.sinAgenda) where.id = -1;
  else if (alcance.mesero) where.mesero = alcance.mesero;
  const esGlobal = req.usuario.rol === 'admin' && !alcance.mesero;

  const reservas = await Reserva.findAll({
    where,
    attributes: ['zona', 'personas', 'estadoReserva', 'fecha', 'mesero'],
    raw: true,
  });

  const porZona = Object.fromEntries(ZONAS.map((s) => [s.nombre, 0]));
  const porEstado = Object.fromEntries(ESTADOS_RESERVA.map((e) => [e, 0]));
  const porMes = {};
  const porMesero = {};
  let personasAtendidas = 0;

  reservas.forEach((r) => {
    porZona[r.zona] = (porZona[r.zona] || 0) + 1;
    porEstado[r.estadoReserva] = (porEstado[r.estadoReserva] || 0) + 1;
    const mes = String(r.fecha).slice(0, 7);
    porMes[mes] = (porMes[mes] || 0) + 1;
    const mesero = r.mesero || 'Sin asignar';
    porMesero[mesero] = (porMesero[mesero] || 0) + 1;
    if (r.estadoReserva === 'completada') personasAtendidas += r.personas || 0;
  });

  const hoy = fechaLocal();
  const proximas = reservas.filter((r) => r.fecha >= hoy && ['pendiente', 'confirmada'].includes(r.estadoReserva)).length;

  const totales = { reservas: reservas.length, proximas, personasAtendidas };
  if (esGlobal) {
    totales.usuarios = await Usuario.count({ where: { estado: true } });
    totales.platos = await Plato.count({ where: { estado: true } });
  }

  res.json({
    alcance: esGlobal ? 'global' : 'mesero',
    mesero: alcance.mesero || null,
    totales,
    porZona: Object.entries(porZona).map(([zona, total]) => ({ zona, total })),
    porEstado: Object.entries(porEstado).map(([estado, total]) => ({ estado, total })),
    porMes: Object.keys(porMes).sort().map((mes) => ({ mes, total: porMes[mes] })),
    porMesero: Object.entries(porMesero).map(([mesero, total]) => ({ mesero, total })),
  });
};
