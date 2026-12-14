export default function Modal({ titulo, onCerrar, children, ancho = 560 }) {
  return (
    <div className="modal-fondo" onMouseDown={(e) => e.target === e.currentTarget && onCerrar()}>
      <div className="modal-caja" style={{ maxWidth: ancho }} role="dialog" aria-modal="true">
        <div className="modal-cabecera">
          <h3>{titulo}</h3>
          <button type="button" className="modal-x" onClick={onCerrar} aria-label="Cerrar">
            <i className="bi bi-x-lg"></i>
          </button>
        </div>
        <div className="modal-cuerpo">{children}</div>
      </div>
    </div>
  );
}
