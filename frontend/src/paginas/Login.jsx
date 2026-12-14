import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexto/AuthContext';
import { ErrorApi } from '../servicios/api';
import { validarLogin } from '../utilidades/validaciones';
import Campo from '../componentes/Campo';
import Captcha from '../componentes/Captcha';
import Alerta from '../componentes/Alerta';

export default function Login() {
  const { login, usuario } = useAuth();
  const navegar = useNavigate();
  const ubicacion = useLocation();

  const [datos, setDatos] = useState({ email: '', password: '' });
  const [captcha, setCaptcha] = useState({ id: '', texto: '' });
  const [recarga, setRecarga] = useState(0);
  const [errores, setErrores] = useState({});
  const [error, setError] = useState('');
  const [segundosBloqueo, setSegundosBloqueo] = useState(0);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (usuario) navegar('/', { replace: true });
  }, [usuario, navegar]);

  useEffect(() => {
    if (segundosBloqueo <= 0) return;
    const temporizador = setTimeout(() => setSegundosBloqueo((s) => s - 1), 1000);
    return () => clearTimeout(temporizador);
  }, [segundosBloqueo]);

  const cambiar = (e) => setDatos({ ...datos, [e.target.name]: e.target.value });

  async function enviar(evento) {
    evento.preventDefault();
    setError('');
    const erroresLocales = validarLogin({ ...datos, captchaTexto: captcha.texto });
    setErrores(erroresLocales);
    if (Object.keys(erroresLocales).length) return;

    setEnviando(true);
    try {
      await login({ email: datos.email.trim(), password: datos.password, captchaId: captcha.id, captchaTexto: captcha.texto });
      navegar(ubicacion.state?.desde || '/', { replace: true });
    } catch (e) {
      if (e instanceof ErrorApi) {
        setErrores(e.erroresPorCampo());
        if (e.estado === 423) {
          setSegundosBloqueo(e.datos.segundosRestantes || 0);
          setError(e.message);
        } else if (e.datos.intentosRestantes !== undefined) {
          setError(`${e.message}. Te quedan ${e.datos.intentosRestantes} intento(s) antes del bloqueo.`);
        } else {
          setError(e.message);
        }
      }
      setCaptcha((c) => ({ ...c, texto: '' }));
      setRecarga((r) => r + 1);
    } finally {
      setEnviando(false);
    }
  }

  const bloqueado = segundosBloqueo > 0;
  const minutos = String(Math.floor(segundosBloqueo / 60)).padStart(2, '0');
  const segundos = String(segundosBloqueo % 60).padStart(2, '0');

  return (
    <div className="pagina pagina-centrada">
      <form className="form-reserva tarjeta-auth" onSubmit={enviar} noValidate>
        <h2 className="titulo-seccion">Iniciar sesión</h2>

        <Alerta tipo="exito">{ubicacion.state?.mensaje}</Alerta>
        <Alerta tipo="error">{error}</Alerta>
        {bloqueado && (
          <Alerta tipo="info">
            Podrás intentarlo de nuevo en <b>{minutos}:{segundos}</b>
          </Alerta>
        )}

        <Campo etiqueta="Correo electrónico" error={errores.email}>
          <input type="email" name="email" value={datos.email} onChange={cambiar} placeholder="correo@ejemplo.com" autoComplete="username" />
        </Campo>

        <Campo etiqueta="Contraseña" error={errores.password}>
          <input type="password" name="password" value={datos.password} onChange={cambiar} autoComplete="current-password" />
        </Campo>

        <Captcha
          texto={captcha.texto}
          onTexto={(texto) => setCaptcha((c) => ({ ...c, texto }))}
          onId={(id) => setCaptcha((c) => ({ ...c, id }))}
          recarga={recarga}
          error={errores.captchaTexto}
        />

        <input className="btn-reservar" type="submit" value={enviando ? 'INGRESANDO...' : 'INGRESAR'} disabled={enviando || bloqueado} />

        <p className="enlaces-auth">
          <Link to="/olvide-password">¿Olvidaste tu contraseña?</Link>
          <span>¿No tienes cuenta? <Link to="/registro">Regístrate</Link></span>
        </p>
      </form>
    </div>
  );
}
