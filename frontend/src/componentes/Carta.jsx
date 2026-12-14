import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../servicios/api';
import Alerta from './Alerta';
import Revelar from './Revelar';
import { emojiDe } from '../datosNegocio';
import { useAuth } from '../contexto/AuthContext';

export default function Carta() {
  const { usuario } = useAuth();
  const veStock = ['admin', 'mesero'].includes(usuario?.rol);
  const [platos, setPlatos] = useState([]);
  const [categoria, setCategoria] = useState('todas');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    api
      .get('/platos', { auth: false })
      .then(setPlatos)
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false));
  }, []);

  const categorias = [...new Set(platos.map((p) => p.categoria))];
  const visibles = platos.filter((p) => categoria === 'todas' || p.categoria === categoria);

  return (
    <main>
      <section className="banner-pagina">
        <div className="contenedor">
          <span className="eyebrow">Menú</span>
          <h1>Nuestra <em>carta</em></h1>
          <p>Sabores de Bolivia, preparados al momento.</p>
        </div>
      </section>

      <section className="seccion">
        <div className="contenedor">
          {cargando && (
            <div className="grid-platos">
              {[1, 2, 3, 4].map((n) => <div key={n} className="esqueleto" />)}
            </div>
          )}
          <Alerta tipo="error">{error}</Alerta>
          {!cargando && !error && platos.length === 0 && <p className="estado-vacio">Aún no hay platos en la carta.</p>}

          {categorias.length > 1 && (
            <div className="filtros">
              <button className={categoria === 'todas' ? 'activo' : ''} onClick={() => setCategoria('todas')}>Todos</button>
              {categorias.map((c) => (
                <button key={c} className={categoria === c ? 'activo' : ''} onClick={() => setCategoria(c)}>{c}</button>
              ))}
            </div>
          )}

          <div className="grid-platos">
            {visibles.map((p, i) => (
              <Revelar key={p.id} retraso={(i % 4) * 80} className="tarjeta-prod">
                <div className="prod-imagen">
                  {p.imagen ? <img src={p.imagen} alt={p.nombre} loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none'; }} /> : <div className="prod-vacio" aria-hidden="true">{emojiDe(p.categoria)}</div>}
                  <span className="prod-categoria">{p.categoria}</span>
                  {p.stock === 0 && <span className="prod-agotado">Agotado</span>}
                </div>
                <div className="prod-cuerpo">
                  <h3>{p.nombre}</h3>
                  <p>{p.descripcion}</p>
                  <div className="prod-pie">
                    <span className="precio">Bs {Number(p.precio).toFixed(2)}</span>
                    {veStock && p.stock > 0 && <small>{p.stock} porciones</small>}
                  </div>
                  <Link to="/Reservas" className="btn-borde btn-bloque">Reservar mesa</Link>
                </div>
              </Revelar>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
