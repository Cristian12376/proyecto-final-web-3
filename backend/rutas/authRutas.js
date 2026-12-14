import express from 'express';
import {
  obtenerCaptcha, registro, login, logout, perfil, olvidePassword, restablecerPassword,
} from '../controladores/authControlador.js';
import { verificarToken } from '../middlewares/auth.js';
import { validarRegistro, validarLogin, validarOlvide, validarRestablecer } from '../validadores/authValidador.js';

const rutas = express.Router();

rutas.get('/captcha', obtenerCaptcha);
rutas.post('/registro', validarRegistro, registro);
rutas.post('/login', validarLogin, login);
rutas.post('/olvide-password', validarOlvide, olvidePassword);
rutas.post('/restablecer-password', validarRestablecer, restablecerPassword);

rutas.post('/logout', verificarToken, logout);
rutas.get('/perfil', verificarToken, perfil);

export default rutas;
