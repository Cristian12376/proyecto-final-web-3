import { useEffect, useState } from 'react';
import { api } from '../servicios/api';
import { formatoFechaHora } from '../utilidades/formato';
import SubMenuPanel from '../componentes/SubMenuPanel';
import Alerta from '../componentes/Alerta';

const ETIQUETAS = { ingreso: 'estado-completada', salida: 'estado-confirmada', fallido: 'estado-cancelada' };

export default function AdminLogs() {
  const [logs, setLogs] = useState([]);
  const [filtros, setFiltros] = useState({ evento: '', usuario: '' });
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const espera = setTimeout(async () => {
      try {
        const p = new URLSearchParams();
        if (filtros.evento) p.set('evento', filtros.evento);
        if (filtros.usuario.trim()) p.set('usuario', filtros.usuario.trim());
        setLogs(await api.get(`/logs?${p.toString()}`));
        setError('');
      } catch (e) {
        setError(e.message);
      } finally {
        setCargando(false);
      }
    }, 300);
    return () => clearTimeout(espera);
  }, [filtros]);

  return (
    <div className="pagina pagina-tabla">
      <h2 className="titulo-seccion">Log de acceso</h2>
      <SubMenuPanel />

      <div className="barra-herramientas">
        <select value={filtros.evento} onChange={(e) => setFiltros({ ...filtros, evento: e.target.value })}>
          <option value="">Todos los eventos</option>
          <option value="ingreso">Ingresos</option>
          <option value="salida">Salidas</option>
          <option value="fallido">Intentos fallidos</option>
        </select>
        <input type="text" placeholder="Buscar por correo..." value={filtros.usuario} onChange={(e) => setFiltros({ ...filtros, usuario: e.target.value })} />
      </div>

      <Alerta tipo="error">{error}</Alerta>

      <div className="tabla-scroll">
        <table className="tabla">
          <thead><tr><th>Fecha y hora</th><th>Usuario</th><th>Evento</th><th>IP</th><th>Navegador</th></tr></thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l.id}>
                <td data-label="Fecha y hora">{formatoFechaHora(l.fecha)}</td>
                <td data-label="Usuario">{l.usuario}</td>
                <td data-label="Evento"><span className={`etiqueta ${ETIQUETAS[l.evento]}`}>{l.evento}</span></td>
                <td data-label="IP">{l.ip}</td>
                <td data-label="Navegador">{l.navegador}</td>
              </tr>
            ))}
            {!cargando && logs.length === 0 && <tr><td colSpan="5" className="estado-vacio">Sin registros</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
