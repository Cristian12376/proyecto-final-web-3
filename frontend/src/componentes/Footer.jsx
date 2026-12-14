import { Link } from 'react-router-dom';
import { negocio } from '../datosNegocio';

export default function Footer() {
  return (
    <>
      <footer className="pie">
        <div className="pie-grid">
          <div className="pie-marca">
            <div className="pie-logo"><i className="bi bi-cup-hot"></i> Mic<b>cos</b></div>
            <p>Comida típica boliviana hecha con receta de casa: sabor, tradición y cariño en cada plato.</p>
            <div className="pie-redes">
              {negocio.redes.map((r) => (
                <a key={r.nombre} href={r.url} aria-label={r.nombre} title={r.nombre}><i className={`bi ${r.icono}`}></i></a>
              ))}
              <a href={`https://wa.me/${negocio.whatsapp}`} target="_blank" rel="noreferrer" aria-label="WhatsApp"><i className="bi bi-whatsapp"></i></a>
            </div>
          </div>

          <div>
            <h4>Explora</h4>
            <ul>
              <li><Link to="/">Inicio</Link></li>
              <li><Link to="/Carta">Nuestra carta</Link></li>
              <li><Link to="/Reservas">Reservar mesa</Link></li>
            </ul>
          </div>

          <div>
            <h4>Horario</h4>
            <ul className="pie-horario">
              {negocio.horario.map((h) => (
                <li key={h.dias}><span>{h.dias}</span><b>{h.horas}</b></li>
              ))}
            </ul>
          </div>

          <div>
            <h4>Contacto</h4>
            <ul className="pie-contacto">
              <li><i className="bi bi-geo-alt"></i> {negocio.direccion}</li>
              <li><i className="bi bi-telephone"></i> {negocio.telefono}</li>
              <li><i className="bi bi-envelope"></i> {negocio.email}</li>
            </ul>
          </div>
        </div>
        <div className="pie-copy">&copy; {new Date().getFullYear()} {negocio.nombre} · Todos los derechos reservados</div>
      </footer>
    </>
  );
}
