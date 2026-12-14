import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { Usuario } from '../modelos/index.js';

export const verificarToken = async (req, res, next) => {
  const cabecera = req.headers.authorization || '';
  const token = cabecera.startsWith('Bearer ') ? cabecera.slice(7) : null;
  if (!token) return res.status(401).json({ mensaje: 'Debes iniciar sesión' });

  try {
    const payload = jwt.verify(token, env.jwtSecreto);
    const usuario = await Usuario.findOne({ where: { id: payload.id, estado: true } });
    if (!usuario) return res.status(401).json({ mensaje: 'La cuenta ya no está disponible' });

    req.usuario = {
      id: usuario.id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol,
      meseroAsignado: usuario.meseroAsignado,
    };
    next();
  } catch (error) {
    return res.status(401).json({ mensaje: 'Sesión inválida o vencida, inicia sesión nuevamente' });
  }
};

export const permitirRoles = (...rolesPermitidos) => (req, res, next) => {
  if (!req.usuario || !rolesPermitidos.includes(req.usuario.rol)) {
    return res.status(403).json({ mensaje: 'No tienes permisos para realizar esta acción' });
  }
  next();
};
