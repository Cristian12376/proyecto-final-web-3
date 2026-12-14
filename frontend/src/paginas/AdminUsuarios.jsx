import { useCallback, useEffect, useState } from 'react';
import { api, ErrorApi } from '../servicios/api';
import { useAuth } from '../contexto/AuthContext';
import { validarUsuario } from '../utilidades/validaciones';
import SubMenuPanel from '../componentes/SubMenuPanel';
import Campo from '../componentes/Campo';
import Modal from '../componentes/Modal';
import Alerta from '../componentes/Alerta';
import MedidorPassword from '../componentes/MedidorPassword';

const VACIO = { nombre: '', email: '', password: '', rol: 'cliente', meseroAsignado: '' };

function FormUsuario({ inicial, esEdicion, meseros, onGuardar }) {
  const [datos, setDatos] = useState(inicial);
  const [errores, setErrores] = useState({});
  const [errorGeneral, setErrorGeneral] = useState('');
  const [enviando, setEnviando] = useState(false);
  const cambiar = (e) => setDatos({ ...datos, [e.target.name]: e.target.value });

  async function enviar(evento) {
    evento.preventDefault();
    setErrorGeneral('');
    const locales = validarUsuario(datos, { esEdicion });
    setErrores(locales);
    if (Object.keys(locales).length) return;

    setEnviando(true);
    try {
      const cuerpo = { nombre: datos.nombre.trim(), email: datos.email.trim(), rol: datos.rol };
      if (datos.rol === 'mesero') cuerpo.meseroAsignado = datos.meseroAsignado;
      if (datos.password) cuerpo.password = datos.password;
      await onGuardar(cuerpo);
    } catch (e) {
      if (e instanceof ErrorApi) {
        setErrores(e.erroresPorCampo());
        setErrorGeneral(e.message);
      }
      setEnviando(false);
    }
  }

  return (
    <form className="form-modal" onSubmit={enviar} noValidate>
      <Alerta tipo="error">{errorGeneral}</Alerta>
      <Campo etiqueta="Nombre completo" error={errores.nombre}>
        <input name="nombre" value={datos.nombre} onChange={cambiar} />
      </Campo>
      <Campo etiqueta="Correo electrónico" error={errores.email}>
        <input name="email" type="email" value={datos.email} onChange={cambiar} />
      </Campo>
      <Campo etiqueta="Rol" error={errores.rol}>
        <select name="rol" value={datos.rol} onChange={cambiar}>
          <option value="cliente">cliente</option>
          <option value="mesero">mesero</option>
          <option value="admin">admin</option>
        </select>
      </Campo>
      {datos.rol === 'mesero' && (
        <Campo etiqueta="Mesero asignado (su agenda)" error={errores.meseroAsignado} ayuda="Este usuario solo verá las reservas y estadísticas de ese mesero">
          <select name="meseroAsignado" value={datos.meseroAsignado || ''} onChange={cambiar}>
            <option value="">Selecciona…</option>
            {meseros.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
        </Campo>
      )}
      <Campo etiqueta={esEdicion ? 'Nueva contraseña (opcional)' : 'Contraseña'} error={errores.password}>
        <input name="password" type="password" value={datos.password} onChange={cambiar} autoComplete="new-password" />
      </Campo>
      <MedidorPassword password={datos.password} />
      <input className="btn-reservar" type="submit" value={enviando ? 'GUARDANDO...' : 'GUARDAR'} disabled={enviando} />
    </form>
  );
}

export default function AdminUsuarios() {
  const { usuario: yo } = useAuth();
  const [usuarios, setUsuarios] = useState([]);
  const [vista, setVista] = useState('activos');
  const [modal, setModal] = useState(null);
  const [aviso, setAviso] = useState({ tipo: '', texto: '' });
  const [cargando, setCargando] = useState(true);
  const [meseros, setMeseros] = useState([]);

  useEffect(() => {
    api.get('/catalogo', { auth: false }).then((c) => setMeseros(c.meseros)).catch(() => {});
  }, []);

  const cargar = useCallback(async () => {
    try {
      setUsuarios(await api.get(`/usuarios?estado=${vista}`));
    } catch (e) {
      setAviso({ tipo: 'error', texto: e.message });
    } finally {
      setCargando(false);
    }
  }, [vista]);
  useEffect(() => { cargar(); }, [cargar]);

  async function ejecutar(promesa, mensaje) {
    try {
      await promesa;
      setAviso({ tipo: 'exito', texto: mensaje });
      cargar();
    } catch (e) {
      setAviso({ tipo: 'error', texto: e.message });
    }
  }

  async function guardar(cuerpo) {
    if (modal.usuario) await api.patch(`/usuarios/${modal.usuario.id}`, cuerpo);
    else await api.post('/usuarios', cuerpo);
    setAviso({ tipo: 'exito', texto: modal.usuario ? 'Usuario actualizado' : 'Usuario creado' });
    setModal(null);
    cargar();
  }

  return (
    <div className="pagina pagina-tabla">
      <h2 className="titulo-seccion">Gestión de usuarios</h2>
      <SubMenuPanel />

      <div className="barra-herramientas">
        <select value={vista} onChange={(e) => setVista(e.target.value)}>
          <option value="activos">Activos</option>
          <option value="eliminados">Eliminados</option>
          <option value="todos">Todos</option>
        </select>
        <button className="btn-dorado" onClick={() => setModal({})}><i className="bi bi-person-plus"></i> Nuevo usuario</button>
      </div>

      <Alerta tipo={aviso.tipo || 'info'}>{aviso.texto}</Alerta>

      <div className="tabla-scroll">
        <table className="tabla">
          <thead><tr><th>ID</th><th>Nombre</th><th>Correo</th><th>Rol</th><th>Estado</th><th>Acciones</th></tr></thead>
          <tbody>
            {usuarios.map((u) => (
              <tr key={u.id} className={u.estado ? '' : 'fila-eliminada'}>
                <td data-label="ID">{u.id}</td>
                <td data-label="Nombre">{u.nombre}</td>
                <td data-label="Correo">{u.email}</td>
                <td data-label="Rol"><span className="etiqueta">{u.rol}</span>{u.meseroAsignado && <small> → {u.meseroAsignado}</small>}</td>
                <td data-label="Estado">
                  <span className={`etiqueta ${u.estado ? 'estado-completada' : 'estado-cancelada'}`}>{u.estado ? 'activo' : 'eliminado'}</span>
                  {u.bloqueado && <span className="etiqueta estado-pendiente" style={{ marginLeft: 6 }}>bloqueado</span>}
                </td>
                <td data-label="Acciones" className="acciones">
                  {u.estado ? (
                    <>
                      <button title="Editar" className="btn-icono" onClick={() => setModal({ usuario: u })}><i className="bi bi-pencil-square"></i></button>
                      {u.bloqueado && (
                        <button title="Desbloquear" className="btn-icono" onClick={() => ejecutar(api.patch(`/usuarios/${u.id}/desbloquear`), 'Usuario desbloqueado')}><i className="bi bi-unlock"></i></button>
                      )}
                      {u.id !== yo.id && (
                        <button title="Eliminar" className="btn-icono peligro" onClick={() => window.confirm(`¿Eliminar a ${u.nombre}?`) && ejecutar(api.delete(`/usuarios/${u.id}`), 'Usuario eliminado')}><i className="bi bi-trash"></i></button>
                      )}
                    </>
                  ) : (
                    <button title="Restaurar" className="btn-icono" onClick={() => ejecutar(api.patch(`/usuarios/${u.id}/restaurar`), 'Usuario restaurado')}><i className="bi bi-arrow-counterclockwise"></i></button>
                  )}
                </td>
              </tr>
            ))}
            {!cargando && usuarios.length === 0 && <tr><td colSpan="6" className="estado-vacio">No hay usuarios</td></tr>}
          </tbody>
        </table>
      </div>

      {modal && (
        <Modal titulo={modal.usuario ? 'Editar usuario' : 'Nuevo usuario'} onCerrar={() => setModal(null)}>
          <FormUsuario
            inicial={modal.usuario ? { ...VACIO, nombre: modal.usuario.nombre, email: modal.usuario.email, rol: modal.usuario.rol, meseroAsignado: modal.usuario.meseroAsignado || '' } : VACIO}
            meseros={meseros}
            esEdicion={Boolean(modal.usuario)}
            onGuardar={guardar}
          />
        </Modal>
      )}
    </div>
  );
}
