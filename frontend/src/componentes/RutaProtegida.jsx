import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexto/AuthContext';

export default function RutaProtegida({ roles, children }) {
  const { usuario, cargando } = useAuth();
  const ubicacion = useLocation();

  if (cargando) return <div className="pagina"><p className="estado-vacio">Verificando sesión…</p></div>;

  if (!usuario) return <Navigate to="/login" replace state={{ desde: ubicacion.pathname }} />;

  if (roles && !roles.includes(usuario.rol)) {
    return (
      <div className="pagina">
        <div className="tarjeta-aviso">
          <i className="bi bi-shield-lock"></i>
          <h2>Acceso restringido</h2>
          <p>Tu rol (<b>{usuario.rol}</b>) no tiene permiso para ver esta sección.</p>
        </div>
      </div>
    );
  }
  return children;
}
