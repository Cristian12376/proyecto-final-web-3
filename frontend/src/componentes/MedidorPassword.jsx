import { evaluarPassword, CRITERIOS } from '../utilidades/password';

const COLORES = { débil: '#d9534f', intermedio: '#f0ad4e', fuerte: '#5cb85c' };

export default function MedidorPassword({ password }) {
  if (!password) return null;
  const { nivel, puntaje, cumplidos } = evaluarPassword(password);

  return (
    <div className="medidor">
      <div className="medidor-barra">
        <div style={{ width: `${(puntaje / CRITERIOS.length) * 100}%`, background: COLORES[nivel] }} />
      </div>
      <strong style={{ color: COLORES[nivel] }}>Contraseña {nivel}</strong>
      <ul>
        {CRITERIOS.map((c) => (
          <li key={c.clave} className={cumplidos[c.clave] ? 'ok' : ''}>
            <i className={`bi ${cumplidos[c.clave] ? 'bi-check-circle-fill' : 'bi-circle'}`}></i> {c.texto}
          </li>
        ))}
      </ul>
    </div>
  );
}
