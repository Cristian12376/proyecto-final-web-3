import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

const configurado = Boolean(env.smtp.host && env.smtp.usuario && env.smtp.password);

const transporte = configurado
  ? nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.puerto,
      secure: env.smtp.puerto === 465,
      auth: { user: env.smtp.usuario, pass: env.smtp.password },
    })
  : null;

export const correoActivo = configurado;

export async function enviarCorreo({ para, asunto, texto, html }) {
  if (!transporte) return false;
  await transporte.sendMail({ from: env.smtp.de, to: para, subject: asunto, text: texto, html });
  return true;
}
