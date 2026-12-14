import 'dotenv/config';

export const env = {
  puerto: Number(process.env.PUERTO) || 3001,
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',

  db: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    nombre: process.env.DB_NOMBRE || 'miccos',
    usuario: process.env.DB_USUARIO || 'root',
    password: process.env.DB_PASSWORD || '',
  },

  jwtSecreto: process.env.JWT_SECRETO || 'secreto_solo_para_desarrollo',
  jwtExpira: process.env.JWT_EXPIRA || '2h',
  maxIntentosLogin: Number(process.env.MAX_INTENTOS_LOGIN) || 3,
  bloqueoMinutos: Number(process.env.BLOQUEO_MINUTOS) || 2,

  smtp: {
    host: process.env.SMTP_HOST || '',
    puerto: Number(process.env.SMTP_PUERTO) || 587,
    usuario: process.env.SMTP_USUARIO || '',
    password: process.env.SMTP_PASSWORD || '',
    de: process.env.SMTP_DE || 'Miccos <no-responder@miccos.com>',
  },

  devDevolverEnlace: (process.env.DEV_DEVOLVER_ENLACE ?? 'false') === 'true',
};
