export const CRITERIOS = [
  { clave: 'largo8', texto: 'Mínimo 8 caracteres', prueba: (p) => p.length >= 8 },
  { clave: 'largo12', texto: '12 o más caracteres (bonus)', prueba: (p) => p.length >= 12 },
  { clave: 'minuscula', texto: 'Una letra minúscula', prueba: (p) => /[a-z]/.test(p) },
  { clave: 'mayuscula', texto: 'Una letra mayúscula', prueba: (p) => /[A-Z]/.test(p) },
  { clave: 'numero', texto: 'Un número', prueba: (p) => /\d/.test(p) },
  { clave: 'simbolo', texto: 'Un símbolo (!@#$%...)', prueba: (p) => /[^A-Za-z0-9]/.test(p) },
];

export function evaluarPassword(password = '') {
  const cumplidos = {};
  CRITERIOS.forEach((c) => (cumplidos[c.clave] = c.prueba(password)));
  const puntaje = Object.values(cumplidos).filter(Boolean).length;

  let nivel;
  if (!cumplidos.largo8 || puntaje <= 3) nivel = 'débil';
  else if (puntaje <= 5) nivel = 'intermedio';
  else nivel = 'fuerte';

  return { nivel, puntaje, cumplidos };
}
