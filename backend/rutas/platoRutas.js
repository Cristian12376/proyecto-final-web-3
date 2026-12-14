import express from 'express';
import {
  obtPlatos, gestionPlatos, obtPlato, insertaPlato,
  actualizaPlato, eliminaPlato, restauraPlato,
} from '../controladores/platoControlador.js';
import { verificarToken, permitirRoles } from '../middlewares/auth.js';
import { validarId } from '../validadores/comun.js';
import { validarCrearPlato, validarActualizarPlato } from '../validadores/platoValidador.js';

const rutas = express.Router();
const soloAdmin = [verificarToken, permitirRoles('admin')];

rutas.get('/', obtPlatos);
rutas.get('/gestion', ...soloAdmin, gestionPlatos);
rutas.get('/:id', validarId, obtPlato);
rutas.post('/', ...soloAdmin, validarCrearPlato, insertaPlato);
rutas.patch('/:id', ...soloAdmin, validarId, validarActualizarPlato, actualizaPlato);
rutas.patch('/:id/restaurar', ...soloAdmin, validarId, restauraPlato);
rutas.delete('/:id', ...soloAdmin, validarId, eliminaPlato);

export default rutas;
