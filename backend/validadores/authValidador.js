import { body } from 'express-validator';
import { validar, REGEX_NOMBRE_COMPLETO } from './comun.js';
import { evaluarPassword } from '../utilidades/password.js';

const reglaPassword = (campo = 'password') =>
  body(campo)
    .isString().withMessage('La contraseña es obligatoria')
    .bail()
    .custom((valor) => evaluarPassword(valor).nivel !== 'débil')
    .withMessage('Contraseña débil: usa mínimo 8 caracteres combinando mayúsculas, minúsculas, números y símbolos');

const reglaConfirmar = body('confirmar')
  .custom((valor, { req }) => valor === req.body.password)
  .withMessage('Las contraseñas no coinciden');

const reglasCaptcha = [
  body('captchaId').notEmpty().withMessage('Falta el CAPTCHA'),
  body('captchaTexto').trim().notEmpty().withMessage('Escribe el texto del CAPTCHA'),
];

const reglaEmail = body('email')
  .trim().toLowerCase()
  .isEmail().withMessage('Ingresa un correo electrónico válido')
  .isLength({ max: 120 }).withMessage('El correo es demasiado largo');

export const validarRegistro = [
  body('nombre')
    .trim()
    .matches(REGEX_NOMBRE_COMPLETO).withMessage('Ingresa tu nombre completo (nombre y apellido, solo letras)')
    .isLength({ max: 100 }).withMessage('El nombre es demasiado largo'),
  reglaEmail,
  reglaPassword('password'),
  reglaConfirmar,
  ...reglasCaptcha,
  validar,
];

export const validarLogin = [
  reglaEmail,
  body('password').notEmpty().withMessage('Ingresa tu contraseña'),
  ...reglasCaptcha,
  validar,
];

export const validarOlvide = [reglaEmail, ...reglasCaptcha, validar];

export const validarRestablecer = [
  body('token').trim().notEmpty().withMessage('Falta el token de recuperación'),
  reglaPassword('password'),
  reglaConfirmar,
  validar,
];

export { reglaPassword, reglaEmail };
