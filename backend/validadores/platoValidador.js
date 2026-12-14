
import { body } from 'express-validator';
import { validar } from './comun.js';

const campo = (nombre, esCreacion) => (esCreacion ? body(nombre) : body(nombre).optional());

const reglas = (esCreacion) => [
  campo('nombre', esCreacion)
    .trim().notEmpty().withMessage('El nombre no puede ir vacío')
    .isLength({ min: 2, max: 100 }).withMessage('El nombre debe tener entre 2 y 100 caracteres'),
  body('descripcion').optional({ values: 'falsy' })
    .trim().isLength({ max: 300 }).withMessage('La descripción admite máximo 300 caracteres'),
  campo('categoria', esCreacion)
    .trim().notEmpty().withMessage('La categoría es obligatoria')
    .isLength({ max: 60 }).withMessage('La categoría admite máximo 60 caracteres'),
  campo('precio', esCreacion)
    .isFloat({ min: 0.01 }).withMessage('El precio debe ser un número mayor a 0')
    .toFloat(),
  campo('stock', esCreacion)
    .isInt({ min: 0 }).withMessage('El stock debe ser un entero mayor o igual a 0')
    .toInt(),
  body('imagen').optional({ values: 'falsy' })
    .trim().isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('La imagen debe ser una URL válida (http/https)'),
  validar,
];

export const validarCrearPlato = reglas(true);
export const validarActualizarPlato = reglas(false);
