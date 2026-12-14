
import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';

import { env } from './config/env.js';
import { conectaDB } from './config/bd.js';
import { cargarSemilla } from './utilidades/semilla.js';
import { openapi } from './docs/openapi.js';
import { rutaNoEncontrada, manejadorErrores } from './middlewares/errores.js';

import authRutas from './rutas/authRutas.js';
import platoRutas from './rutas/platoRutas.js';
import usuarioRutas from './rutas/usuarioRutas.js';
import reservaRutas from './rutas/reservaRutas.js';
import { catalogoRutas, estadisticaRutas, reporteRutas, logRutas } from './rutas/otrasRutas.js';

const app = express();
app.set('trust proxy', 1);

app.use(
  cors({
    origin: [...env.frontendUrl.split(',').map((u) => u.trim()), 'http://127.0.0.1:5173'],
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.use(express.json({ limit: '100kb' }));

app.use('/api/auth', authRutas);
app.use('/api/platos', platoRutas);
app.use('/api/usuarios', usuarioRutas);
app.use('/api/reservas', reservaRutas);
app.use('/api/catalogo', catalogoRutas);
app.use('/api/estadisticas', estadisticaRutas);
app.use('/api/reportes', reporteRutas);
app.use('/api/logs', logRutas);

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openapi, { customSiteTitle: 'API Miccos' }));

app.get('/', (req, res) => res.json({ mensaje: 'API Miccos activa', documentacion: '/api-docs' }));

app.use(rutaNoEncontrada);
app.use(manejadorErrores);

await conectaDB();
await cargarSemilla();
app.listen(env.puerto, () => {
  console.log(`Servidor en http://localhost:${env.puerto}`);
  console.log(`Documentación Swagger en http://localhost:${env.puerto}/api-docs`);
});
