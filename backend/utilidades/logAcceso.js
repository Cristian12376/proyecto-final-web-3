import { LogAcceso } from '../modelos/index.js';
import { obtenerIp, obtenerNavegador } from './cliente.js';

export async function registrarAcceso(req, { usuarioId = null, usuario, evento }) {
  try {
    await LogAcceso.create({
      usuarioId,
      usuario,
      evento,
      ip: obtenerIp(req),
      navegador: obtenerNavegador(req),
      fecha: new Date(),
    });
  } catch (error) {
    console.log('No se pudo registrar el log de acceso:', error.message);
  }
}
