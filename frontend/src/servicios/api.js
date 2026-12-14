const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
const CLAVE_TOKEN = 'miccos_token';

export const guardarToken = (token) => localStorage.setItem(CLAVE_TOKEN, token);
export const obtenerToken = () => localStorage.getItem(CLAVE_TOKEN);
export const borrarToken = () => localStorage.removeItem(CLAVE_TOKEN);

export class ErrorApi extends Error {
  constructor(mensaje, estado, datos = {}) {
    super(mensaje);
    this.estado = estado;
    this.datos = datos;
  }
  erroresPorCampo() {
    const mapa = {};
    (this.datos.errores || []).forEach((e) => (mapa[e.campo] = e.mensaje));
    return mapa;
  }
}

async function peticion(ruta, { metodo = 'GET', cuerpo, auth = true } = {}) {
  const cabeceras = { 'Content-Type': 'application/json' };
  const token = obtenerToken();
  if (auth && token) cabeceras.Authorization = `Bearer ${token}`;

  let respuesta;
  try {
    respuesta = await fetch(`${API_URL}${ruta}`, {
      method: metodo,
      headers: cabeceras,
      body: cuerpo ? JSON.stringify(cuerpo) : undefined,
    });
  } catch {
    throw new ErrorApi('No se pudo conectar con el servidor. ¿Está encendido el backend?', 0);
  }

  const datos = await respuesta.json().catch(() => ({}));
  if (!respuesta.ok) {
    if (respuesta.status === 401 && auth && token) window.dispatchEvent(new Event('miccos:sesion-expirada'));
    throw new ErrorApi(datos.mensaje || 'Ocurrió un error', respuesta.status, datos);
  }
  return datos;
}

export const api = {
  get: (ruta, opciones) => peticion(ruta, opciones),
  post: (ruta, cuerpo, opciones) => peticion(ruta, { ...opciones, metodo: 'POST', cuerpo }),
  patch: (ruta, cuerpo, opciones) => peticion(ruta, { ...opciones, metodo: 'PATCH', cuerpo }),
  delete: (ruta, opciones) => peticion(ruta, { ...opciones, metodo: 'DELETE' }),

  async descargarPdf(ruta, nombreArchivo) {
    let respuesta;
    try {
      respuesta = await fetch(`${API_URL}${ruta}`, { headers: { Authorization: `Bearer ${obtenerToken()}` } });
    } catch {
      throw new ErrorApi('No se pudo conectar con el servidor', 0);
    }
    if (!respuesta.ok) {
      const datos = await respuesta.json().catch(() => ({}));
      throw new ErrorApi(datos.mensaje || 'No se pudo generar el reporte', respuesta.status);
    }
    const blob = await respuesta.blob();
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = nombreArchivo;
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
    URL.revokeObjectURL(url);
  },
};
