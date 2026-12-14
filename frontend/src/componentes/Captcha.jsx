import { useEffect, useState } from 'react';
import { api } from '../servicios/api';

export default function Captcha({ texto, onTexto, onId, recarga = 0, error }) {
  const [imagen, setImagen] = useState('');
  const [fallo, setFallo] = useState(false);
  const [cuenta, setCuenta] = useState(0);

  useEffect(() => {
    let cancelado = false;
    async function cargar() {
      setImagen('');
      setFallo(false);
      try {
        const datos = await api.get('/auth/captcha', { auth: false });
        if (cancelado) return;
        setImagen(datos.imagen);
        onId(datos.id);
      } catch {
        if (!cancelado) setFallo(true);
      }
    }
    cargar();
    return () => {
      cancelado = true;
    };
  }, [recarga, cuenta]);

  return (
    <div className="campo-form">
      <label>Verificación (CAPTCHA)</label>
      <div className="captcha-fila">
        <div className="captcha-imagen">
          {imagen && <img src={imagen} alt="CAPTCHA: texto a escribir" />}
          {!imagen && !fallo && <span>Cargando…</span>}
          {fallo && <span>Sin conexión</span>}
        </div>
        <button type="button" className="btn-icono" onClick={() => setCuenta((c) => c + 1)} title="Nueva imagen">
          <i className="bi bi-arrow-clockwise"></i>
        </button>
      </div>
      <input
        type="text"
        value={texto}
        onChange={(e) => onTexto(e.target.value)}
        placeholder="Escribe los caracteres de la imagen"
        autoComplete="off"
        maxLength={8}
      />
      {error && <small className="error-campo">{error}</small>}
    </div>
  );
}
