import bcrypt from 'bcryptjs';

export function evaluarPassword(password = '') {
  const criterios = {
    largo8: password.length >= 8,
    largo12: password.length >= 12,
    minuscula: /[a-z]/.test(password),
    mayuscula: /[A-Z]/.test(password),
    numero: /\d/.test(password),
    simbolo: /[^A-Za-z0-9]/.test(password),
  };
  const puntaje = Object.values(criterios).filter(Boolean).length;

  let nivel;
  if (!criterios.largo8 || puntaje <= 3) nivel = 'débil';
  else if (puntaje <= 5) nivel = 'intermedio';
  else nivel = 'fuerte';

  return { nivel, puntaje, criterios };
}

export const esPasswordAceptable = (password) => evaluarPassword(password).nivel !== 'débil';

export const encriptarPassword = (password) => bcrypt.hash(password, 10);

export const compararPassword = (password, hash) => bcrypt.compare(password, hash);
