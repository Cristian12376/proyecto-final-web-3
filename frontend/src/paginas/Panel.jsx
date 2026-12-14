
import { useEffect, useState } from 'react';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement,
  PointElement, LineElement, Tooltip, Legend, Filler,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { api } from '../servicios/api';
import { useAuth } from '../contexto/AuthContext';
import SubMenuPanel from '../componentes/SubMenuPanel';
import Alerta from '../componentes/Alerta';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, PointElement, LineElement, Tooltip, Legend, Filler);

ChartJS.defaults.color = '#e9d3a8';
ChartJS.defaults.borderColor = 'rgba(255,255,255,0.12)';
ChartJS.defaults.font.family = 'Montserrat, sans-serif';

const DORADOS = ['#e0a030', '#e0b872', '#8a6a33', '#f0d9a0', '#a77d3d'];
const COLORES_ESTADO = { pendiente: '#f0ad4e', confirmada: '#5bc0de', completada: '#5cb85c', cancelada: '#d9534f' };


const opcionesBase = { responsive: true, maintainAspectRatio: false };
const opcionesEjes = {
  ...opcionesBase,
  plugins: { legend: { display: false } },
  scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
};

export default function Panel() {
  const { usuario } = useAuth();
  const [estadisticas, setEstadisticas] = useState(null);
  const [error, setError] = useState('');
  const [estadoPdf, setEstadoPdf] = useState('');
  const [meseros, setMeseros] = useState([]);
  const [mesero, setMesero] = useState('');

  const esAdmin = usuario.rol === 'admin';
  const consultaMesero = esAdmin && mesero ? `mesero=${encodeURIComponent(mesero)}` : '';

  useEffect(() => {
    if (esAdmin) api.get('/catalogo', { auth: false }).then((c) => setMeseros(c.meseros)).catch(() => {});
  }, [esAdmin]);

  useEffect(() => {
    setError('');
    api.get(`/estadisticas${consultaMesero ? `?${consultaMesero}` : ''}`).then(setEstadisticas).catch((e) => setError(e.message));
  }, [consultaMesero]);

  const global = estadisticas?.alcance === 'global';
  const etiquetaVista = global ? 'Estadísticas de todo el negocio' : `Estadísticas de ${estadisticas?.mesero || usuario.meseroAsignado || 'tu agenda'}`;

  async function descargar(ruta, archivo) {
    setError('');
    try {
      await api.descargarPdf(ruta, archivo);
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div className="pagina">
      <h2 className="titulo-seccion">{esAdmin ? 'Panel de control' : 'Mi panel'}</h2>
      <SubMenuPanel />

      {esAdmin && (
        <div className="barra-herramientas">
          <select value={mesero} onChange={(e) => setMesero(e.target.value)} aria-label="Ver estadísticas de">
            <option value="">Ver: todo el negocio</option>
            {meseros.map((b) => <option key={b} value={b}>Ver: {b}</option>)}
          </select>
        </div>
      )}
      {!esAdmin && !usuario.meseroAsignado && (
        <Alerta tipo="info">Tu usuario aún no tiene un mesero asignado. Pide al administrador que lo vincule en Panel → Usuarios.</Alerta>
      )}
      <Alerta tipo="error">{error}</Alerta>

      <div className="caja-reportes">
        <h3><i className="bi bi-file-earmark-pdf"></i> Reportes en PDF{!esAdmin && usuario.meseroAsignado ? ` · ${usuario.meseroAsignado}` : ''}</h3>
        <div className="barra-herramientas">
          <select value={estadoPdf} onChange={(e) => setEstadoPdf(e.target.value)}>
            <option value="">Reservas: todas</option>
            <option value="pendiente">Reservas: pendientes</option>
            <option value="confirmada">Reservas: confirmadas</option>
            <option value="completada">Reservas: completadas</option>
            <option value="cancelada">Reservas: canceladas</option>
          </select>
          <button className="btn-dorado" onClick={() => descargar(`/reportes/reservas?${[estadoPdf && `estadoReserva=${estadoPdf}`, consultaMesero].filter(Boolean).join('&')}`, 'reporte-reservas.pdf')}>
            Descargar reporte de reservas
          </button>
          {esAdmin && (
            <button className="btn-dorado" onClick={() => descargar('/reportes/platos', 'reporte-platos.pdf')}>
              Descargar reporte de platos
            </button>
          )}
        </div>
      </div>

      {!estadisticas && !error && <p className="estado-vacio">Cargando estadísticas…</p>}

      {estadisticas && (
        <>
          <p className="vista-actual"><i className="bi bi-funnel"></i> {etiquetaVista}</p>
          <div className="resumen">
            <div><i className="bi bi-calendar-check"></i><strong>{estadisticas.totales.reservas}</strong><span>Reservas</span></div>
            <div><i className="bi bi-hourglass-split"></i><strong>{estadisticas.totales.proximas}</strong><span>Próximas reservas</span></div>
            {global && <div><i className="bi bi-people"></i><strong>{estadisticas.totales.usuarios}</strong><span>Usuarios</span></div>}
            {global && <div><i className="bi bi-egg-fried"></i><strong>{estadisticas.totales.platos}</strong><span>Carta</span></div>}
            <div><i className="bi bi-people-fill"></i><strong>{estadisticas.totales.personasAtendidas}</strong><span>Personas atendidas</span></div>
          </div>

          <div className="graficos">
            <div className="grafico">
              <h4>Reservas por zona</h4>
              <div className="grafico-lienzo">
                <Bar
                  options={opcionesEjes}
                  data={{
                    labels: estadisticas.porZona.map((s) => s.zona),
                    datasets: [{ data: estadisticas.porZona.map((s) => s.total), backgroundColor: DORADOS, borderRadius: 6 }],
                  }}
                />
              </div>
            </div>

            <div className="grafico">
              <h4>Reservas por estado</h4>
              <div className="grafico-lienzo">
                <Doughnut
                  options={{ ...opcionesBase, plugins: { legend: { position: 'bottom' } } }}
                  data={{
                    labels: estadisticas.porEstado.map((e) => e.estado),
                    datasets: [{
                      data: estadisticas.porEstado.map((e) => e.total),
                      backgroundColor: estadisticas.porEstado.map((e) => COLORES_ESTADO[e.estado]),
                      borderColor: '#0e0e0e',
                    }],
                  }}
                />
              </div>
            </div>

            <div className="grafico">
              <h4>Reservas por mes</h4>
              <div className="grafico-lienzo">
                <Line
                  options={opcionesEjes}
                  data={{
                    labels: estadisticas.porMes.map((m) => m.mes),
                    datasets: [{
                      data: estadisticas.porMes.map((m) => m.total),
                      borderColor: '#e0a030', backgroundColor: 'rgba(224,160,48,0.25)',
                      fill: true, tension: 0.3, pointRadius: 4,
                    }],
                  }}
                />
              </div>
            </div>

            {global && (
            <div className="grafico">
              <h4>Reservas por mesero</h4>
              <div className="grafico-lienzo">
                <Bar
                  options={{ ...opcionesEjes, indexAxis: 'y', scales: { x: { beginAtZero: true, ticks: { precision: 0 } } } }}
                  data={{
                    labels: estadisticas.porMesero.map((b) => b.mesero),
                    datasets: [{ data: estadisticas.porMesero.map((b) => b.total), backgroundColor: '#e0a030', borderRadius: 6 }],
                  }}
                />
              </div>
            </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
