import { NavLink } from 'react-router-dom';
import { useAuth } from '../contexto/AuthContext';

const SECCIONES = [
  { ruta: '/panel', texto: 'Estadísticas', icono: 'bi-bar-chart-line', roles: ['admin', 'mesero'] },
  { ruta: '/admin/platos', texto: 'Platos', icono: 'bi-egg-fried', roles: ['admin'] },
  { ruta: '/admin/usuarios', texto: 'Usuarios', icono: 'bi-people', roles: ['admin'] },
  { ruta: '/admin/logs', texto: 'Log de acceso', icono: 'bi-clock-history', roles: ['admin'] },
];

export default function SubMenuPanel() {
  const { usuario } = useAuth();
  return (
    <nav className="submenu">
      {SECCIONES.filter((s) => s.roles.includes(usuario.rol)).map((s) => (
        <NavLink key={s.ruta} to={s.ruta} end className={({ isActive }) => (isActive ? 'activo' : '')}>
          <i className={`bi ${s.icono}`}></i> {s.texto}
        </NavLink>
      ))}
    </nav>
  );
}
