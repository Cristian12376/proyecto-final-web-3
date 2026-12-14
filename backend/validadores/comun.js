import { validationResult, param } from 'express-validator';

export const validar = (req, res, next) => {
  const errores = validationResult(req);
  if (errores.isEmpty()) return next();
  res.status(400).json({
    mensaje: 'Hay datos inválidos en el formulario',
    errores: errores.array({ onlyFirstError: true }).map((e) => ({ campo: e.path, mensaje: e.msg })),
  });
};

export const validarId = [param('id').isInt({ min: 1 }).withMessage('El id no es válido').toInt(), validar];

export const REGEX_NOMBRE_COMPLETO = /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü]+(\s+[A-Za-zÁÉÍÓÚáéíóúÑñÜü]+)+$/;
export const REGEX_TELEFONO = /^\d{8,9}$/;
