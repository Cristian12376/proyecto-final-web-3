import { useCallback, useEffect, useState } from 'react';
import { api, ErrorApi } from '../servicios/api';
import { validarPlato } from '../utilidades/validaciones';
import { formatoBs } from '../utilidades/formato';
import SubMenuPanel from '../componentes/SubMenuPanel';
import Campo from '../componentes/Campo';
import Modal from '../componentes/Modal';
import Alerta from '../componentes/Alerta';

const VACIO = { nombre: '', descripcion: '', categoria: 'Platos principales', precio: '', stock: '', imagen: '' };

function FormPlato({ inicial, onGuardar }) {
  const [datos, setDatos] = useState(inicial);
  const [errores, setErrores] = useState({});
  const [errorGeneral, setErrorGeneral] = useState('');
  const [enviando, setEnviando] = useState(false);
  const cambiar = (e) => setDatos({ ...datos, [e.target.name]: e.target.value });

  async function enviar(evento) {
    evento.preventDefault();
    setErrorGeneral('');
    const locales = validarPlato(datos);
    setErrores(locales);
    if (Object.keys(locales).length) return;

    setEnviando(true);
    try {
      await onGuardar({
        nombre: datos.nombre.trim(), descripcion: datos.descripcion.trim(), categoria: datos.categoria.trim(),
        precio: Number(datos.precio), stock: Number(datos.stock), imagen: datos.imagen.trim(),
      });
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
      <Campo etiqueta="Nombre" error={errores.nombre}>
        <input name="nombre" value={datos.nombre} onChange={cambiar} maxLength={100} />
      </Campo>
      <Campo etiqueta="Categoría" error={errores.categoria}>
        <input name="categoria" value={datos.categoria} onChange={cambiar} maxLength={60} list="categorias" />
        <datalist id="categorias">
          <option value="Platos principales" />
          <option value="Sopas" />
          <option value="Salteñas y desayunos" />
          <option value="Bebidas" />
          <option value="Postres" />
        </datalist>
      </Campo>
      <div className="input-doble">
        <Campo etiqueta="Precio (Bs)" error={errores.precio}>
          <input name="precio" type="number" step="0.01" min="0" value={datos.precio} onChange={cambiar} />
        </Campo>
        <Campo etiqueta="Porciones disponibles" error={errores.stock}>
          <input name="stock" type="number" step="1" min="0" value={datos.stock} onChange={cambiar} />
        </Campo>
      </div>
      <Campo etiqueta="URL de la imagen (opcional)" error={errores.imagen}>
        <input name="imagen" value={datos.imagen} onChange={cambiar} placeholder="https://..." />
      </Campo>
      <Campo etiqueta="Descripción (opcional)" error={errores.descripcion}>
        <textarea name="descripcion" value={datos.descripcion} onChange={cambiar} maxLength={300} />
      </Campo>
      <input className="btn-reservar" type="submit" value={enviando ? 'GUARDANDO...' : 'GUARDAR'} disabled={enviando} />
    </form>
  );
}

export default function AdminPlatos() {
  const [platos, setPlatos] = useState([]);
  const [vista, setVista] = useState('activos');
  const [modal, setModal] = useState(null);
  const [aviso, setAviso] = useState({ tipo: '', texto: '' });
  const [cargando, setCargando] = useState(true);

  const cargar = useCallback(async () => {
    try {
      setPlatos(await api.get(`/platos/gestion?estado=${vista}`));
    } catch (e) {
      setAviso({ tipo: 'error', texto: e.message });
    } finally {
      setCargando(false);
    }
  }, [vista]);
  useEffect(() => { cargar(); }, [cargar]);

  async function guardar(datos) {
    if (modal.plato) await api.patch(`/platos/${modal.plato.id}`, datos);
    else await api.post('/platos', datos);
    setAviso({ tipo: 'exito', texto: modal.plato ? 'Plato actualizado' : 'Plato creado' });
    setModal(null);
    cargar();
  }

  async function eliminar(p) {
    if (!window.confirm(`¿Eliminar "${p.nombre}"? (se podrá restaurar)`)) return;
    try {
      await api.delete(`/platos/${p.id}`);
      setAviso({ tipo: 'exito', texto: 'Plato eliminado' });
      cargar();
    } catch (e) { setAviso({ tipo: 'error', texto: e.message }); }
  }

  async function restaurar(p) {
    try {
      await api.patch(`/platos/${p.id}/restaurar`);
      setAviso({ tipo: 'exito', texto: 'Plato restaurado' });
      cargar();
    } catch (e) { setAviso({ tipo: 'error', texto: e.message }); }
  }

  return (
    <div className="pagina pagina-tabla">
      <h2 className="titulo-seccion">Gestión de platos</h2>
      <SubMenuPanel />

      <div className="barra-herramientas">
        <select value={vista} onChange={(e) => setVista(e.target.value)}>
          <option value="activos">Activos</option>
          <option value="eliminados">Eliminados</option>
          <option value="todos">Todos</option>
        </select>
        <button className="btn-dorado" onClick={() => setModal({})}><i className="bi bi-plus-lg"></i> Nuevo plato</button>
      </div>

      <Alerta tipo={aviso.tipo || 'info'}>{aviso.texto}</Alerta>

      <div className="tabla-scroll">
        <table className="tabla">
          <thead>
            <tr><th>Imagen</th><th>Plato</th><th>Categoría</th><th>Precio</th><th>Porciones</th><th>Estado</th><th>Acciones</th></tr>
          </thead>
          <tbody>
            {platos.map((p) => (
              <tr key={p.id} className={p.estado ? '' : 'fila-eliminada'}>
                <td data-label="Imagen">{p.imagen ? <img className="miniatura" src={p.imagen} alt="" onError={(e) => { e.currentTarget.style.display = 'none'; }} /> : <span className="miniatura-vacia">🍽️</span>}</td>
                <td data-label="Plato">{p.nombre}<br /><small>{p.descripcion}</small></td>
                <td data-label="Categoría">{p.categoria}</td>
                <td data-label="Precio">{formatoBs(p.precio)}</td>
                <td data-label="Porciones">{p.stock}</td>
                <td data-label="Estado"><span className={`etiqueta ${p.estado ? 'estado-completada' : 'estado-cancelada'}`}>{p.estado ? 'activo' : 'eliminado'}</span></td>
                <td data-label="Acciones" className="acciones">
                  {p.estado ? (
                    <>
                      <button title="Editar" className="btn-icono" onClick={() => setModal({ plato: p })}><i className="bi bi-pencil-square"></i></button>
                      <button title="Eliminar" className="btn-icono peligro" onClick={() => eliminar(p)}><i className="bi bi-trash"></i></button>
                    </>
                  ) : (
                    <button title="Restaurar" className="btn-icono" onClick={() => restaurar(p)}><i className="bi bi-arrow-counterclockwise"></i></button>
                  )}
                </td>
              </tr>
            ))}
            {!cargando && platos.length === 0 && <tr><td colSpan="7" className="estado-vacio">No hay platos</td></tr>}
          </tbody>
        </table>
      </div>

      {modal && (
        <Modal titulo={modal.plato ? 'Editar plato' : 'Nuevo plato'} onCerrar={() => setModal(null)}>
          <FormPlato
            inicial={modal.plato ? { ...VACIO, ...modal.plato, precio: String(modal.plato.precio), stock: String(modal.plato.stock), descripcion: modal.plato.descripcion || '', imagen: modal.plato.imagen || '' } : VACIO}
            onGuardar={guardar}
          />
        </Modal>
      )}
    </div>
  );
}
