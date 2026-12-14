import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, ErrorApi } from '../servicios/api';
import { validarRegistro } from '../utilidades/validaciones';
import Campo from '../componentes/Campo';
import Captcha from '../componentes/Captcha';
import MedidorPassword from '../componentes/MedidorPassword';
import Alerta from '../componentes/Alerta';

export default function Registro() {
  const navegar = useNavigate();
  const [datos, setDatos] = useState({ nombre: '', email: '', password: '', confirmar: '' });
  const [captcha, setCaptcha] = useState({ id: '', texto: '' });
  const [recarga, setRecarga] = useState(0);
  const [errores, setErrores] = useState({});
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const cambiar = (e) => setDatos({ ...datos, [e.target.name]: e.target.value });

  async function enviar(evento) {
    evento.preventDefault();
    setError('');
    const erroresLocales = validarRegistro({ ...datos, captchaTexto: captcha.texto });
    setErrores(erroresLocales);
    if (Object.keys(erroresLocales).length) return;

    setEnviando(true);
    try {
      await api.post('/auth/registro', { ...datos, captchaId: captcha.id, captchaTexto: captcha.texto }, { auth: false });
      navegar('/login', { state: { mensaje: 'Cuenta creada correctamente. Ya puedes iniciar sesión.' } });
    } catch (e) {
      if (e instanceof ErrorApi) {
        setErrores(e.erroresPorCampo());
        setError(e.message);
      }
      setCaptcha((c) => ({ ...c, texto: '' }));
      setRecarga((r) => r + 1);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="pagina pagina-centrada">
      <form className="form-reserva tarjeta-auth" onSubmit={enviar} noValidate>
        <h2 className="titulo-seccion">Crear cuenta</h2>
        <Alerta tipo="error">{error}</Alerta>

        <Campo etiqueta="Nombre completo" error={errores.nombre}>
          <input type="text" name="nombre" value={datos.nombre} onChange={cambiar} placeholder="Nombre y apellido" autoComplete="name" />
        </Campo>

        <Campo etiqueta="Correo electrónico" error={errores.email}>
          <input type="email" name="email" value={datos.email} onChange={cambiar} placeholder="correo@ejemplo.com" autoComplete="username" />
        </Campo>

        <Campo etiqueta="Contraseña" error={errores.password}>
          <input type="password" name="password" value={datos.password} onChange={cambiar} autoComplete="new-password" />
        </Campo>
        <MedidorPassword password={datos.password} />

        <Campo etiqueta="Confirmar contraseña" error={errores.confirmar}>
          <input type="password" name="confirmar" value={datos.confirmar} onChange={cambiar} autoComplete="new-password" />
        </Campo>

        <Captcha
          texto={captcha.texto}
          onTexto={(texto) => setCaptcha((c) => ({ ...c, texto }))}
          onId={(id) => setCaptcha((c) => ({ ...c, id }))}
          recarga={recarga}
          error={errores.captchaTexto}
        />

        <input className="btn-reservar" type="submit" value={enviando ? 'CREANDO...' : 'REGISTRARME'} disabled={enviando} />
        <p className="enlaces-auth"><span>¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></span></p>
      </form>
    </div>
  );
}
