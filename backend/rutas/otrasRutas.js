import express from 'express';
import { obtenerCatalogo } from '../controladores/catalogoControlador.js';
import { obtEstadisticas } from '../controladores/estadisticaControlador.js';
import { reporteReservas, reportePlatos } from '../controladores/reporteControlador.js';
import { obtLogs } from '../controladores/logControlador.js';
import { verificarToken, permitirRoles } from '../middlewares/auth.js';

export const catalogoRutas = express.Router();
catalogoRutas.get('/', obtenerCatalogo);

export const estadisticaRutas = express.Router();
estadisticaRutas.get('/', verificarToken, permitirRoles('admin', 'mesero'), obtEstadisticas);

export const reporteRutas = express.Router();
reporteRutas.get('/reservas', verificarToken, permitirRoles('admin', 'mesero'), reporteReservas);
reporteRutas.get('/platos', verificarToken, permitirRoles('admin'), reportePlatos);

export const logRutas = express.Router();
logRutas.get('/', verificarToken, permitirRoles('admin'), obtLogs);
