import { MESEROS } from '../config/catalogo.js';

export function alcanceMesero(usuario, meseroSolicitado) {
  if (usuario.rol === 'mesero') {
    if (!usuario.meseroAsignado) return { sinAgenda: true };
    return { mesero: usuario.meseroAsignado };
  }
  return { mesero: MESEROS.includes(meseroSolicitado) ? meseroSolicitado : null };
}
