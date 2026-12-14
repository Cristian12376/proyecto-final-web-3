import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { enviarCorreo } from '../utilidades/correo.js';
import { env } from '../config/env.js';
import { Usuario } from '../modelos/index.js';
import { crearCaptcha, verificarCaptcha } from '../utilidades/captcha.js';
import { evaluarPassword, encriptarPassword, compararPassword } from '../utilidades/password.js';
import { registrarAcceso } from '../utilidades/logAcceso.js';

const datosPublicos = (u) => ({ id: u.id, nombre: u.nombre, email: u.email, rol: u.rol, meseroAsignado: u.meseroAsignado });

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

export const obtenerCaptcha = (req, res) => {
  res.json(crearCaptcha());
};

export const registro = async (req, res) => {
  const { nombre, email, password, captchaId, captchaTexto } = req.body;

  if (!verificarCaptcha(captchaId, captchaTexto)) {
    return res.status(400).json({ mensaje: 'CAPTCHA incorrecto o vencido', codigo: 'CAPTCHA' });
  }

  const existente = await Usuario.findOne({ where: { email } });
  if (existente) return res.status(409).json({ mensaje: 'Ya existe una cuenta con ese correo' });

  const hash = await encriptarPassword(password);
  const usuario = await Usuario.create({ nombre, email, password: hash, rol: 'cliente' });

  res.status(201).json({
    mensaje: 'Cuenta creada correctamente. Ya puedes iniciar sesión',
    nivelPassword: evaluarPassword(password).nivel,
    usuario: datosPublicos(usuario),
  });
};

export const login = async (req, res) => {
  const { email, password, captchaId, captchaTexto } = req.body;

  if (!verificarCaptcha(captchaId, captchaTexto)) {
    return res.status(400).json({ mensaje: 'CAPTCHA incorrecto o vencido', codigo: 'CAPTCHA' });
  }

  const usuario = await Usuario.findOne({ where: { email, estado: true } });
  if (!usuario) {
    await registrarAcceso(req, { usuario: email, evento: 'fallido' });
    return res.status(401).json({ mensaje: 'Correo o contraseña incorrectos' });
  }

  const ahora = new Date();
  if (usuario.bloqueadoHasta && usuario.bloqueadoHasta > ahora) {
    const segundosRestantes = Math.ceil((usuario.bloqueadoHasta - ahora) / 1000);
    return res.status(423).json({
      mensaje: `Cuenta bloqueada temporalmente por demasiados intentos. Intenta de nuevo en ${Math.ceil(segundosRestantes / 60)} min`,
      codigo: 'BLOQUEADO',
      segundosRestantes,
    });
  }
  if (usuario.bloqueadoHasta) {
    usuario.bloqueadoHasta = null;
    usuario.intentosFallidos = 0;
  }

  const correcta = await compararPassword(password, usuario.password);
  if (!correcta) {
    usuario.intentosFallidos += 1;
    await registrarAcceso(req, { usuarioId: usuario.id, usuario: usuario.email, evento: 'fallido' });

    if (usuario.intentosFallidos >= env.maxIntentosLogin) {
      usuario.bloqueadoHasta = new Date(Date.now() + env.bloqueoMinutos * 60 * 1000);
      usuario.intentosFallidos = 0;
      await usuario.save();
      return res.status(423).json({
        mensaje: `Superaste ${env.maxIntentosLogin} intentos. Cuenta bloqueada por ${env.bloqueoMinutos} minuto(s)`,
        codigo: 'BLOQUEADO',
        segundosRestantes: env.bloqueoMinutos * 60,
      });
    }
    await usuario.save();
    return res.status(401).json({
      mensaje: 'Correo o contraseña incorrectos',
      intentosRestantes: env.maxIntentosLogin - usuario.intentosFallidos,
    });
  }

  usuario.intentosFallidos = 0;
  usuario.bloqueadoHasta = null;
  await usuario.save();

  const token = jwt.sign({ id: usuario.id, rol: usuario.rol }, env.jwtSecreto, { expiresIn: env.jwtExpira });
  await registrarAcceso(req, { usuarioId: usuario.id, usuario: usuario.email, evento: 'ingreso' });

  res.json({ mensaje: `Bienvenido, ${usuario.nombre}`, token, usuario: datosPublicos(usuario) });
};

export const logout = async (req, res) => {
  await registrarAcceso(req, { usuarioId: req.usuario.id, usuario: req.usuario.email, evento: 'salida' });
  res.json({ mensaje: 'Sesión cerrada' });
};

export const perfil = (req, res) => {
  res.json({ usuario: req.usuario });
};

export const olvidePassword = async (req, res) => {
  const { email, captchaId, captchaTexto } = req.body;

  if (!verificarCaptcha(captchaId, captchaTexto)) {
    return res.status(400).json({ mensaje: 'CAPTCHA incorrecto o vencido', codigo: 'CAPTCHA' });
  }

  const respuesta = { mensaje: 'Si el correo está registrado, se generó un enlace para restablecer la contraseña' };

  const usuario = await Usuario.findOne({ where: { email, estado: true } });
  if (usuario) {
    const token = crypto.randomBytes(32).toString('hex');
    usuario.resetTokenHash = hashToken(token);
    usuario.resetTokenExpira = new Date(Date.now() + 15 * 60 * 1000);
    await usuario.save();

    const enlace = `${env.frontendUrl.split(",")[0].trim()}/restablecer/${token}`;
    console.log(`\n[Recuperación de contraseña] ${usuario.email}\n  Enlace (válido 15 min): ${enlace}\n`);
    try {
      await enviarCorreo({
        para: usuario.email,
        asunto: 'Recupera tu contraseña · Miccos',
        texto: `Hola ${usuario.nombre}, usa este enlace para crear una nueva contraseña (válido 15 minutos): ${enlace}`,
        html: `<p>Hola ${usuario.nombre},</p><p>Usa este enlace para crear una nueva contraseña (válido 15 minutos):</p><p><a href="${enlace}">${enlace}</a></p><p>Si no lo pediste, ignora este correo.</p>`,
      });
    } catch (e) {
      console.error('No se pudo enviar el correo de recuperación:', e.message);
    }
    if (env.devDevolverEnlace) respuesta.enlaceDesarrollo = enlace;
  }
  res.json(respuesta);
};

export const restablecerPassword = async (req, res) => {
  const { token, password } = req.body;

  const usuario = await Usuario.findOne({ where: { resetTokenHash: hashToken(token), estado: true } });
  if (!usuario || !usuario.resetTokenExpira || usuario.resetTokenExpira < new Date()) {
    return res.status(400).json({ mensaje: 'El enlace de recuperación es inválido o ya venció' });
  }

  usuario.password = await encriptarPassword(password);
  usuario.resetTokenHash = null;
  usuario.resetTokenExpira = null;
  usuario.intentosFallidos = 0;
  usuario.bloqueadoHasta = null;
  await usuario.save();

  res.json({ mensaje: 'Contraseña actualizada. Ya puedes iniciar sesión' });
};
