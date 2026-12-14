import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, ErrorApi } from '../servicios/api';
import { validarNuevaPassword } from '../utilidades/validaciones';
import Campo from '../componentes/Campo';
import MedidorPassword from '../componentes/MedidorPassword';
import Alerta from '../componentes/Alerta';

export default function RestablecerPassword() {
  const { token } = useParams();
  const navegar = useNavigate();
  const [datos, setDatos] = useState({ password: '', confirmar: '' });
  const [errores, setErrores] = useState({});
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const cambiar = (e) => setDatos({ ...datos, [e.target.name]: e.target.value });

  async function enviar(evento) {
    evento.preventDefault();
    setError('');
    const erroresLocales = validarNuevaPassword(datos);
    setErrores(erroresLocales);
    if (Object.keys(erroresLocales).length) return;

    setEnviando(true);
    try {
      await api.post('/auth/restablecer-password', { token, ...datos }, { auth: false });
      navegar('/login', { state: { mensaje: 'Contraseña actualizada. Ya puedes iniciar sesión.' } });
    } catch (e) {
      if (e instanceof ErrorApi) {
        setErrores(e.erroresPorCampo());
        setError(e.message);
      }
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="pagina pagina-centrada">
      <form className="form-reserva tarjeta-auth" onSubmit={enviar} noValidate>
        <h2 className="titulo-seccion">Nueva contraseña</h2>
        <Alerta tipo="error">{error}</Alerta>

        <Campo etiqueta="Nueva contraseña" error={errores.password}>
          <input type="password" name="password" value={datos.password} onChange={cambiar} autoComplete="new-password" />
        </Campo>
        <MedidorPassword password={datos.password} />

        <Campo etiqueta="Confirmar contraseña" error={errores.confirmar}>
          <input type="password" name="confirmar" value={datos.confirmar} onChange={cambiar} autoComplete="new-password" />
        </Campo>

        <input className="btn-reservar" type="submit" value={enviando ? 'GUARDANDO...' : 'CAMBIAR CONTRASEÑA'} disabled={enviando} />
        <p className="enlaces-auth"><Link to="/olvide-password">Solicitar un enlace nuevo</Link></p>
      </form>
    </div>
  );
}
