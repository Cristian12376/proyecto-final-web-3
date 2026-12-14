
import { Plato } from '../modelos/index.js';

const camposPermitidos = (body) => {
  const { nombre, descripcion, categoria, precio, stock, imagen } = body;
  const datos = { nombre, descripcion, categoria, precio, stock, imagen };
  Object.keys(datos).forEach((k) => datos[k] === undefined && delete datos[k]);
  return datos;
};

export const obtPlatos = async (req, res) => {
  const platos = await Plato.findAll({ where: { estado: true }, order: [['categoria', 'ASC'], ['id', 'ASC']] });
  res.json(platos);
};

export const gestionPlatos = async (req, res) => {
  const { estado = 'activos' } = req.query;
  const where = estado === 'todos' ? {} : { estado: estado !== 'eliminados' };
  const platos = await Plato.findAll({ where, order: [['id', 'DESC']] });
  res.json(platos);
};

export const obtPlato = async (req, res) => {
  const plato = await Plato.findOne({ where: { id: req.params.id, estado: true } });
  if (!plato) return res.status(404).json({ mensaje: 'Plato no encontrado' });
  res.json(plato);
};

export const insertaPlato = async (req, res) => {
  const plato = await Plato.create(camposPermitidos(req.body));
  res.status(201).json(plato);
};

export const actualizaPlato = async (req, res) => {
  const id = req.params.id;
  const plato = await Plato.findOne({ where: { id, estado: true } });
  if (!plato) return res.status(404).json({ mensaje: 'Plato no encontrado' });
  await plato.update(camposPermitidos(req.body));
  res.json(plato);
};

export const eliminaPlato = async (req, res) => {
  const plato = await Plato.findOne({ where: { id: req.params.id, estado: true } });
  if (!plato) return res.status(404).json({ mensaje: 'Plato no encontrado' });
  await plato.update({ estado: false });
  res.json({ mensaje: 'Plato eliminado', plato });
};

export const restauraPlato = async (req, res) => {
  const plato = await Plato.findOne({ where: { id: req.params.id, estado: false } });
  if (!plato) return res.status(404).json({ mensaje: 'Plato eliminado no encontrado' });
  await plato.update({ estado: true });
  res.json({ mensaje: 'Plato restaurado', plato });
};
