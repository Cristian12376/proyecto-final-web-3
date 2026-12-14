import crypto from 'node:crypto';

const CARACTERES = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const VIDA_MS = 3 * 60 * 1000;
const almacen = new Map();

const aleatorio = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

function generarTexto(largo = 5) {
  let texto = '';
  for (let i = 0; i < largo; i++) texto += CARACTERES[crypto.randomInt(CARACTERES.length)];
  return texto;
}

function dibujarSvg(texto) {
  const ancho = 170;
  const alto = 56;
  let ruido = '';
  for (let i = 0; i < 6; i++) {
    ruido += `<line x1="${aleatorio(0, ancho)}" y1="${aleatorio(0, alto)}" x2="${aleatorio(0, ancho)}" y2="${aleatorio(0, alto)}" stroke="hsl(${aleatorio(0, 360)},45%,55%)" stroke-width="${aleatorio(1, 2)}" opacity="0.7"/>`;
  }
  for (let i = 0; i < 25; i++) {
    ruido += `<circle cx="${aleatorio(0, ancho)}" cy="${aleatorio(0, alto)}" r="1.4" fill="hsl(${aleatorio(0, 360)},40%,45%)" opacity="0.7"/>`;
  }
  let letras = '';
  const paso = ancho / (texto.length + 1);
  [...texto].forEach((letra, i) => {
    const x = paso * (i + 1);
    const y = aleatorio(34, 42);
    const giro = aleatorio(-25, 25);
    letras += `<text x="${x}" y="${y}" font-size="${aleatorio(28, 34)}" font-family="Arial, Verdana, sans-serif" font-weight="bold" fill="hsl(${aleatorio(0, 360)},55%,28%)" text-anchor="middle" transform="rotate(${giro} ${x} ${y})">${letra}</text>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}"><rect width="100%" height="100%" fill="#f1ead8"/>${ruido}${letras}</svg>`;
}

function limpiarVencidos() {
  const ahora = Date.now();
  for (const [id, dato] of almacen) if (dato.expira < ahora) almacen.delete(id);
}

export function crearCaptcha() {
  limpiarVencidos();
  const id = crypto.randomUUID();
  const texto = generarTexto();
  almacen.set(id, { texto, expira: Date.now() + VIDA_MS });
  const imagen = 'data:image/svg+xml;base64,' + Buffer.from(dibujarSvg(texto)).toString('base64');
  return { id, imagen };
}

export function verificarCaptcha(id, textoIngresado) {
  if (!id || !textoIngresado) return false;
  const dato = almacen.get(id);
  almacen.delete(id);
  if (!dato || dato.expira < Date.now()) return false;
  return dato.texto === String(textoIngresado).trim().toUpperCase();
}
