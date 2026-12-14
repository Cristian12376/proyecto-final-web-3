import { Reserva, Plato } from '../modelos/index.js';
import { enviarReportePdf } from '../utilidades/pdf.js';
import { formatoFecha } from '../utilidades/fechas.js';
import { alcanceMesero } from '../utilidades/alcance.js';

export const reporteReservas = async (req, res) => {
  const where = { estado: true };
  const { estadoReserva, fecha } = req.query;
  if (estadoReserva) where.estadoReserva = estadoReserva;
  if (fecha) where.fecha = fecha;

  const alcance = alcanceMesero(req.usuario, req.query.mesero);
  if (alcance.sinAgenda) where.id = -1;
  else if (alcance.mesero) where.mesero = alcance.mesero;

  const reservas = await Reserva.findAll({ where, order: [['fecha', 'ASC'], ['hora', 'ASC']] });

  const filtros = [alcance.mesero && `mesero: ${alcance.mesero}`, estadoReserva && `estado: ${estadoReserva}`, fecha && `fecha: ${formatoFecha(fecha)}`].filter(Boolean);
  enviarReportePdf(res, {
    titulo: 'Reporte de reservas',
    subtitulo: `Total: ${reservas.length} reserva(s)${filtros.length ? ' | Filtros -> ' + filtros.join(', ') : ''}`,
    nombreArchivo: 'reporte-reservas.pdf',
    horizontal: true,
    columnas: [
      { titulo: 'N°', campo: 'n', ancho: 3 },
      { titulo: 'Cliente', campo: 'nombreCliente', ancho: 16 },
      { titulo: 'Teléfono', campo: 'telefono', ancho: 9 },
      { titulo: 'Zona', campo: 'zona', ancho: 14 },
      { titulo: 'Pers.', campo: 'personas', ancho: 5 },
      { titulo: 'Mesero', campo: 'mesero', ancho: 9 },
      { titulo: 'Fecha', campo: 'fecha', ancho: 9 },
      { titulo: 'Hora', campo: 'hora', ancho: 6 },
      { titulo: 'Estado', campo: 'estadoReserva', ancho: 10 },
    ],
    filas: reservas.map((r, i) => ({
      n: i + 1,
      nombreCliente: r.nombreCliente,
      telefono: r.telefono,
      zona: r.zona,
      personas: r.personas,
      mesero: r.mesero || 'Cualquiera',
      fecha: formatoFecha(r.fecha),
      hora: r.hora,
      estadoReserva: r.estadoReserva,
    })),
  });
};

export const reportePlatos = async (req, res) => {
  const platos = await Plato.findAll({ where: { estado: true }, order: [['categoria', 'ASC'], ['nombre', 'ASC']] });
  const valorInventario = platos.reduce((s, p) => s + Number(p.precio) * p.stock, 0);

  enviarReportePdf(res, {
    titulo: 'Reporte de platos',
    subtitulo: `Total: ${platos.length} plato(s) | Valor del inventario: Bs ${valorInventario.toFixed(2)}`,
    nombreArchivo: 'reporte-platos.pdf',
    columnas: [
      { titulo: 'N°', campo: 'n', ancho: 3 },
      { titulo: 'Plato', campo: 'nombre', ancho: 16 },
      { titulo: 'Categoría', campo: 'categoria', ancho: 14 },
      { titulo: 'Precio (Bs)', campo: 'precio', ancho: 8 },
      { titulo: 'Stock', campo: 'stock', ancho: 6 },
    ],
    filas: platos.map((p, i) => ({
      n: i + 1,
      nombre: p.nombre,
      categoria: p.categoria,
      precio: Number(p.precio).toFixed(2),
      stock: p.stock,
    })),
  });
};
