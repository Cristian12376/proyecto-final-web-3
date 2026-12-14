import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api, ErrorApi } from '../servicios/api';
import { REGEX_EMAIL } from '../utilidades/validaciones';
import Campo from '../componentes/Campo';
import Captcha from '../componentes/Captcha';
import Alerta from '../componentes/Alerta';

export default function OlvidePassword() {
  const [email, setEmail] = useState('');
  const [captcha, setCaptcha] = useState({ id: '', texto: '' });
  const [recarga, setRecarga] = useState(0);
  const [errores, setErrores] = useState({});
  const [error, setError] = useState('');
  const [resultado, setResultado] = useState(null);
  const [enviando, setEnviando] = useState(false);

  async function enviar(evento) {
    evento.preventDefault();
    setError('');
    const e = {};
    if (!REGEX_EMAIL.test(email.trim())) e.email = 'Ingresa un correo electrónico válido';
    if (!captcha.texto.trim()) e.captchaTexto = 'Escribe el texto de la imagen';
    setErrores(e);
    if (Object.keys(e).length) return;

    setEnviando(true);
    try {
      const respuesta = await api.post('/auth/olvide-password', { email: email.trim(), captchaId: captcha.id, captchaTexto: captcha.texto }, { auth: false });
      setResultado(respuesta);
    } catch (err) {
      if (err instanceof ErrorApi) {
        setErrores(err.erroresPorCampo());
        setError(err.message);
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
        <h2 className="titulo-seccion">Recuperar contraseña</h2>

        {resultado ? (
          <>
            <Alerta tipo="exito">{resultado.mensaje}</Alerta>
            {resultado.enlaceDesarrollo && (
              <Alerta tipo="info">
                <b>Modo desarrollo</b> (no hay servidor de correo): el enlace también se imprimió en la consola del backend.
                <br />
                <a href={resultado.enlaceDesarrollo}>Abrir enlace para restablecer la contraseña</a>
              </Alerta>
            )}
            <p className="enlaces-auth"><Link to="/login">Volver a iniciar sesión</Link></p>
          </>
        ) : (
          <>
            <p className="texto-ayuda">Escribe el correo de tu cuenta y te generaremos un enlace para crear una nueva contraseña.</p>
            <Alerta tipo="error">{error}</Alerta>
            <Campo etiqueta="Correo electrónico" error={errores.email}>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="correo@ejemplo.com" />
            </Campo>
            <Captcha
              texto={captcha.texto}
              onTexto={(texto) => setCaptcha((c) => ({ ...c, texto }))}
              onId={(id) => setCaptcha((c) => ({ ...c, id }))}
              recarga={recarga}
              error={errores.captchaTexto}
            />
            <input className="btn-reservar" type="submit" value={enviando ? 'ENVIANDO...' : 'GENERAR ENLACE'} disabled={enviando} />
            <p className="enlaces-auth"><Link to="/login">Volver</Link></p>
          </>
        )}
      </form>
    </div>
  );
}
