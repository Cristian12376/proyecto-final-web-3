import { Link } from 'react-router-dom';
import { negocio } from '../datosNegocio';
import Revelar from './Revelar';
import Contador from './Contador';

const ESPECIALIDADES = [
  { img: '/img/pique-macho.jpg', nombre: 'Pique macho', texto: 'Carne, salchicha, papas, locoto y huevo. Para compartir.', precio: 70 },
  { img: '/img/silpancho.jpg', nombre: 'Silpancho', texto: 'Carne apanada con arroz, papa y huevo frito.', precio: 45 },
  { img: '/img/fricase-paceño.jpg', nombre: 'Fricasé paceño', texto: 'Cerdo en caldo de ají amarillo con mote y chuño.', precio: 50 },
  { img: '/img/salteña.jpg', nombre: 'Salteña', texto: 'Jugosa, horneada cada mañana. De carne o de pollo.', precio: 12 },
];

const PASOS = [
  { n: '01', icono: 'bi-person-plus', titulo: 'Crea tu cuenta', texto: 'Regístrate con tu correo y una contraseña segura.' },
  { n: '02', icono: 'bi-calendar2-check', titulo: 'Reserva tu mesa', texto: 'Elige zona, fecha, hora y cuántos son.' },
  { n: '03', icono: 'bi-emoji-smile', titulo: 'Ven a disfrutar', texto: 'Te esperamos con la mesa lista y el plato caliente.' },
];

export default function Home() {
  return (
    <main className="inicio">
      <section className="portada">
        <div className="portada-fondo" aria-hidden="true"></div>
        <div className="contenedor portada-grid una-columna">
          <div className="portada-texto">
            <span className="sello-plato" aria-hidden="true">🇧🇴</span>
            <span className="eyebrow">Comida típica boliviana · Desde {negocio.fundada}</span>
            <h1>El sabor de <em>Bolivia</em> en tu mesa</h1>
            <p>En Miccos cocinamos con receta de casa: pique macho, silpancho, fricasé, salteñas y más. Reserva tu mesa en un minuto.</p>
            <div className="portada-botones">
              <Link to="/Reservas" className="btn-oro"><i className="bi bi-calendar-check"></i> Reservar mesa</Link>
              <Link to="/Carta" className="btn-borde">Ver la carta</Link>
            </div>
            <ul className="portada-datos">
              <li><strong><Contador valor={17} /></strong><span>Platos típicos</span></li>
              <li><strong><Contador valor={4} /></strong><span>Zonas</span></li>
              <li><strong>10–22h</strong><span>Todos los días</span></li>
            </ul>
          </div>
        </div>
      </section>

      <section className="seccion seccion-oscura">
        <div className="contenedor">
          <Revelar className="encabezado-sec">
            <span className="eyebrow">Especialidades</span>
            <h2 className="titulo-sec">Lo que <em>no puedes perderte</em></h2>
          </Revelar>
          <div className="grid-esp">
            {ESPECIALIDADES.map((e, i) => (
              <Revelar key={e.nombre} retraso={i * 80} className="esp">
                <img className="esp-img" src={e.img} alt={e.nombre} loading="lazy" />
                <h3>{e.nombre}</h3>
                <p>{e.texto}</p>
                <b>Bs {e.precio}</b>
              </Revelar>
            ))}
          </div>
          <Revelar className="centrado">
            <Link to="/Carta" className="btn-borde">Ver toda la carta</Link>
          </Revelar>
        </div>
      </section>

      <section className="seccion">
        <div className="contenedor">
          <Revelar className="encabezado-sec">
            <span className="eyebrow">Reservas</span>
            <h2 className="titulo-sec">Así de <em>fácil</em></h2>
          </Revelar>
          <div className="pasos-m">
            {PASOS.map((p, i) => (
              <Revelar key={p.n} retraso={i * 100} className="paso-m">
                <i className={`bi ${p.icono}`}></i>
                <span>{p.n}</span>
                <h3>{p.titulo}</h3>
                <p>{p.texto}</p>
              </Revelar>
            ))}
          </div>
        </div>
      </section>

      <section className="seccion seccion-oscura">
        <div className="contenedor">
          <Revelar className="encabezado-sec">
            <span className="eyebrow">Visítanos</span>
            <h2 className="titulo-sec">Horario y <em>ubicación</em></h2>
          </Revelar>
          <div className="horario-m">
            {negocio.horario.map((h) => (
              <div key={h.dias}><span>{h.dias}</span><b>{h.horas}</b></div>
            ))}
            <div><span>Dirección</span><b>{negocio.direccion}</b></div>
            <div><span>Teléfono</span><b>{negocio.telefono}</b></div>
          </div>
          <Revelar className="centrado">
            <a href={negocio.mapsUrl} target="_blank" rel="noreferrer" className="btn-oro"><i className="bi bi-geo-alt"></i> Cómo llegar</a>
          </Revelar>
        </div>
      </section>
    </main>
  );
}
