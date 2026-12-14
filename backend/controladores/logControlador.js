import { Op } from 'sequelize';
import { LogAcceso } from '../modelos/index.js';

export const obtLogs = async (req, res) => {
  const { evento, usuario } = req.query;
  const limite = Math.min(Number(req.query.limite) || 200, 1000);

  const where = {};
  if (['ingreso', 'salida', 'fallido'].includes(evento)) where.evento = evento;
  if (usuario) where.usuario = { [Op.like]: `%${usuario}%` };

  const logs = await LogAcceso.findAll({ where, order: [['fecha', 'DESC'], ['id', 'DESC']], limit: limite });
  res.json(logs);
};
