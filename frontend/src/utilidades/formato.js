
export const formatoFecha = (iso) => {
  if (!iso) return '';
  const [a, m, d] = String(iso).slice(0, 10).split('-');
  return `${d}/${m}/${a}`;
};

export const formatoFechaHora = (valor) =>
  new Date(valor).toLocaleString('es-BO', { dateStyle: 'short', timeStyle: 'medium' });

export const formatoBs = (n) => `Bs ${Number(n).toFixed(2)}`;
