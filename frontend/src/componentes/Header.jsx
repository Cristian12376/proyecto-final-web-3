
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexto/AuthContext';

export default function Header() {
  const { usuario, logout } = useAuth();
  const [abierto, setAbierto] = useState(false);
  const [conFondo, setConFondo] = useState(false);
  const { pathname } = useLocation();
  const navegar = useNavigate();

  const puedeVerPanel = usuario && ['admin', 'mesero'].includes(usuario.rol);


  useEffect(() => {
    const alScroll = () => setConFondo(window.scrollY > 30);
    alScroll();
    window.addEventListener('scroll', alScroll, { passive: true });
    return () => window.removeEventListener('scroll', alScroll);
  }, []);

  useEffect(() => setAbierto(false), [pathname]);

  useEffect(() => {
    document.body.style.overflow = abierto ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [abierto]);

  const clase = ({ isActive }) => (isActive ? 'activo' : '');

  async function salir() {
    await logout();
    navegar('/');
  }

  return (
    <header className={`cabecera ${conFondo ? 'con-fondo' : ''} ${abierto ? 'menu-abierto' : ''}`}>
      <div className="cabecera-interior">
        <Link to="/" className="marca-nav" aria-label="Miccos - Inicio">
          <i className="bi bi-cup-hot"></i>
          <span>Mic<b>cos</b></span>
        </Link>

        <button className="btn-menu" onClick={() => setAbierto(!abierto)} aria-label="Abrir menú" aria-expanded={abierto}>
          <span></span><span></span><span></span>
        </button>

        <nav className={`menu ${abierto ? 'abierto' : ''}`}>
          <ul>
            <li><NavLink to="/" end className={clase}>Inicio</NavLink></li>
            <li><NavLink to="/Carta" className={clase}>Carta</NavLink></li>
            <li><NavLink to="/Reservas" className={clase}>Reservas</NavLink></li>
            {puedeVerPanel && (
              <li>
                <NavLink to="/panel" className={({ isActive }) => (isActive || pathname.startsWith('/admin') ? 'activo' : '')}>
                  Panel
                </NavLink>
              </li>
            )}
          </ul>

          <div className="menu-sesion">
            {usuario ? (
              <>
                <span className="usuario-nav"><i className="bi bi-person-circle"></i> {usuario.nombre.split(' ')[0]} <small>{usuario.rol === 'mesero' && usuario.meseroAsignado ? usuario.meseroAsignado : usuario.rol}</small></span>
                <button className="btn-borde" onClick={salir}>Salir</button>
              </>
            ) : (
              <>
                <Link to="/login" className="enlace-sutil">Ingresar</Link>
                <Link to="/registro" className="btn-oro btn-chico">Registrarse</Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
