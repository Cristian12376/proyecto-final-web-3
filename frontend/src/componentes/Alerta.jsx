export default function Alerta({ tipo = 'error', children }) {
  if (!children) return null;
  const iconos = { error: 'bi-exclamation-triangle-fill', exito: 'bi-check-circle-fill', info: 'bi-info-circle-fill' };
  return (
    <div className={`alerta alerta-${tipo}`} role="alert">
      <i className={`bi ${iconos[tipo]}`}></i>
      <div>{children}</div>
    </div>
  );
}
