
const dos = (n) => String(n).padStart(2, '0');

export const fechaLocal = (fecha = new Date()) =>
  `${fecha.getFullYear()}-${dos(fecha.getMonth() + 1)}-${dos(fecha.getDate())}`;

export const horaLocal = (fecha = new Date()) => `${dos(fecha.getHours())}:${dos(fecha.getMinutes())}`;

export const formatoFecha = (iso) => {
  if (!iso) return '';
  const [a, m, d] = String(iso).slice(0, 10).split('-');
  return `${d}/${m}/${a}`;
};
