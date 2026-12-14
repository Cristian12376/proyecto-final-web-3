import express from 'express';
import {
  obtReservas, obtReserva, insertaReserva, actualizaReserva, eliminaReserva,
} from '../controladores/reservaControlador.js';
import { verificarToken } from '../middlewares/auth.js';
import { validarId } from '../validadores/comun.js';
import { validarCrearReserva, validarActualizarReserva } from '../validadores/reservaValidador.js';

const rutas = express.Router();
rutas.use(verificarToken);

rutas.get('/', obtReservas);
rutas.get('/:id', validarId, obtReserva);
rutas.post('/', validarCrearReserva, insertaReserva);
rutas.patch('/:id', validarId, validarActualizarReserva, actualizaReserva);
rutas.delete('/:id', validarId, eliminaReserva);

export default rutas;
