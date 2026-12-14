import { body } from 'express-validator';
import { validar, REGEX_NOMBRE_COMPLETO, REGEX_TELEFONO } from './comun.js';
import { ZONAS, MESEROS, ESTADOS_RESERVA, HORA_APERTURA, HORA_CIERRE } from '../config/catalogo.js';
import { fechaLocal } from '../utilidades/fechas.js';

const campo = (nombre, esCreacion) => (esCreacion ? body(nombre) : body(nombre).optional());

const reglas = (esCreacion) => [
  campo('nombreCliente', esCreacion)
    .trim().matches(REGEX_NOMBRE_COMPLETO).withMessage('Ingresa el nombre completo (nombre y apellido, solo letras)')
    .isLength({ max: 100 }).withMessage('El nombre es demasiado largo'),
  campo('telefono', esCreacion)
    .trim().matches(REGEX_TELEFONO).withMessage('Teléfono inválido: usa solo dígitos (8 o 9 números)'),
  campo('correo', esCreacion)
    .trim().toLowerCase().isEmail().withMessage('Ingresa correctamente tu correo electrónico'),
  campo('zona', esCreacion)
    .isIn(ZONAS.map((s) => s.nombre)).withMessage('Selecciona un zona válido'),
  campo('personas', esCreacion)
    .isInt({ min: 1, max: 20 }).withMessage('Indica entre 1 y 20 personas')
    .toInt(),
  body('mesero').optional({ values: 'falsy' })
    .isIn(MESEROS).withMessage('Selecciona un mesero válido'),
  campo('fecha', esCreacion)
    .isISO8601({ strict: true, strictSeparator: true }).withMessage('La fecha no es válida (AAAA-MM-DD)')
    .bail()
    .custom((valor) => !esCreacion || valor >= fechaLocal())
    .withMessage('La fecha no puede ser anterior a hoy'),
  campo('hora', esCreacion)
    .matches(/^([01]\d|2[0-3]):[0-5]\d$/).withMessage('La hora no es válida (HH:MM)')
    .bail()
    .custom((valor) => valor >= HORA_APERTURA && valor <= HORA_CIERRE)
    .withMessage(`Atendemos de ${HORA_APERTURA} a ${HORA_CIERRE}`),
  body('mensaje').optional({ values: 'falsy' })
    .trim().isLength({ max: 300 }).withMessage('El mensaje admite máximo 300 caracteres'),
  body('estadoReserva').optional()
    .isIn(ESTADOS_RESERVA).withMessage(`El estado debe ser: ${ESTADOS_RESERVA.join(', ')}`),
  validar,
];

export const validarCrearReserva = reglas(true);
export const validarActualizarReserva = reglas(false);
