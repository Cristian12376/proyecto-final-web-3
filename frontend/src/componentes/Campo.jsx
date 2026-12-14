export default function Campo({ etiqueta, error, ayuda, children }) {
  return (
    <div className="campo-form">
      {etiqueta && <label>{etiqueta}</label>}
      {children}
      {ayuda && !error && <small className="ayuda-campo">{ayuda}</small>}
      {error && <small className="error-campo">{error}</small>}
    </div>
  );
}
