import { body } from 'express-validator';
import { validar, REGEX_NOMBRE_COMPLETO } from './comun.js';
import { reglaPassword, reglaEmail } from './authValidador.js';
import { ROLES, MESEROS } from '../config/catalogo.js';
import { evaluarPassword } from '../utilidades/password.js';

export const validarCrearUsuario = [
  body('nombre').trim().matches(REGEX_NOMBRE_COMPLETO).withMessage('Ingresa nombre y apellido (solo letras)'),
  reglaEmail,
  reglaPassword('password'),
  body('rol').isIn(ROLES).withMessage(`El rol debe ser uno de: ${ROLES.join(', ')}`),
  body('meseroAsignado')
    .if(body('rol').equals('mesero'))
    .isIn(MESEROS).withMessage(`Selecciona el mesero asignado: ${MESEROS.join(', ')}`),
  validar,
];

export const validarActualizarUsuario = [
  body('nombre').optional().trim().matches(REGEX_NOMBRE_COMPLETO).withMessage('Ingresa nombre y apellido (solo letras)'),
  body('email').optional().trim().toLowerCase().isEmail().withMessage('Ingresa un correo electrónico válido'),
  body('password').optional({ values: 'falsy' })
    .custom((valor) => evaluarPassword(valor).nivel !== 'débil')
    .withMessage('Contraseña débil: usa mínimo 8 caracteres combinando mayúsculas, minúsculas, números y símbolos'),
  body('rol').optional().isIn(ROLES).withMessage(`El rol debe ser uno de: ${ROLES.join(', ')}`),
  body('meseroAsignado').optional({ values: 'falsy' }).isIn(MESEROS).withMessage('Mesero asignado no válido'),
  validar,
];
