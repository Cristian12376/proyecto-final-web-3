import express from 'express';
import {
  obtUsuarios, insertaUsuario, actualizaUsuario, eliminaUsuario, restauraUsuario, desbloqueaUsuario,
} from '../controladores/usuarioControlador.js';
import { verificarToken, permitirRoles } from '../middlewares/auth.js';
import { validarId } from '../validadores/comun.js';
import { validarCrearUsuario, validarActualizarUsuario } from '../validadores/usuarioValidador.js';

const rutas = express.Router();
rutas.use(verificarToken, permitirRoles('admin'));

rutas.get('/', obtUsuarios);
rutas.post('/', validarCrearUsuario, insertaUsuario);
rutas.patch('/:id', validarId, validarActualizarUsuario, actualizaUsuario);
rutas.patch('/:id/restaurar', validarId, restauraUsuario);
rutas.patch('/:id/desbloquear', validarId, desbloqueaUsuario);
rutas.delete('/:id', validarId, eliminaUsuario);

export default rutas;
