import { useCallback, useEffect, useState } from "react";
import { api, ErrorApi } from "../servicios/api";
import { useAuth } from "../contexto/AuthContext";
import { validarReserva, hoyISO } from "../utilidades/validaciones";
import { formatoFecha } from "../utilidades/formato";
import Campo from "./Campo";
import Modal from "./Modal";
import Alerta from "./Alerta";

const ESTADOS = ["pendiente", "confirmada", "completada", "cancelada"];

function FormReserva({ inicial, catalogo, esEdicion, textoBoton, onGuardar, meseroFijo }) {
  const [datos, setDatos] = useState(inicial);
  const [errores, setErrores] = useState({});
  const [errorGeneral, setErrorGeneral] = useState("");
  const [enviando, setEnviando] = useState(false);

  const cambiar = (e) => setDatos({ ...datos, [e.target.name]: e.target.value });

  async function enviar(evento) {
    evento.preventDefault();
    setErrorGeneral("");

    const erroresLocales = validarReserva(datos, { horario: catalogo.horario, esEdicion });
    setErrores(erroresLocales);
    if (Object.keys(erroresLocales).length > 0) return;

    setEnviando(true);
    try {
      await onGuardar(datos);
      if (!esEdicion) setDatos({ ...inicial, nombreCliente: datos.nombreCliente, correo: datos.correo });
    } catch (e) {
      if (e instanceof ErrorApi) {
        setErrores(e.erroresPorCampo());
        setErrorGeneral(e.message);
      }
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form className="form-reserva" onSubmit={enviar} noValidate>
      <Alerta tipo="error">{errorGeneral}</Alerta>

      <Campo etiqueta="Nombre completo" error={errores.nombreCliente}>
        <input type="text" name="nombreCliente" value={datos.nombreCliente} onChange={cambiar} placeholder="Tu nombre" />
      </Campo>

      <Campo etiqueta="Teléfono / WhatsApp" error={errores.telefono}>
        <input type="tel" name="telefono" value={datos.telefono} onChange={cambiar} placeholder="70000000" />
      </Campo>

      <Campo etiqueta="Correo Electrónico" error={errores.correo}>
        <input type="email" name="correo" value={datos.correo} onChange={cambiar} placeholder="example123@gmail.com" />
      </Campo>

      <Campo etiqueta="Zona" error={errores.zona}>
        <select name="zona" value={datos.zona} onChange={cambiar}>
          <option value="">Selecciona un zona</option>
          {catalogo.zonas.map((s) => (
            <option key={s.nombre} value={s.nombre}>{s.nombre}</option>
          ))}
        </select>
      </Campo>

      <Campo etiqueta="Personas" error={errores.personas}>
        <input type="number" name="personas" min="1" max="20" value={datos.personas} onChange={cambiar} />
      </Campo>

      <Campo etiqueta="Mesero preferido (opcional)" error={errores.mesero}>
        {meseroFijo ? (
          <select name="mesero" value={meseroFijo} disabled><option value={meseroFijo}>{meseroFijo}</option></select>
        ) : (
          <select name="mesero" value={datos.mesero || ""} onChange={cambiar}>
            <option value="">Cualquiera</option>
            {catalogo.meseros.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
        )}
      </Campo>

      <div className="input-doble">
        <Campo etiqueta="Fecha" error={errores.fecha}>
          <input type="date" name="fecha" value={datos.fecha} onChange={cambiar} min={esEdicion ? undefined : hoyISO()} />
        </Campo>
        <Campo
          etiqueta="Hora"
          error={errores.hora}
          ayuda={catalogo.horario && `Atendemos de ${catalogo.horario.apertura} a ${catalogo.horario.cierre}`}
        >
          <input type="time" name="hora" value={datos.hora} onChange={cambiar} />
        </Campo>
      </div>

      <Campo etiqueta="Mensaje adicional (opcional)" error={errores.mensaje}>
        <textarea name="mensaje" value={datos.mensaje || ""} onChange={cambiar} placeholder="Ej: es un cumpleaños, necesitamos una silla para bebé" />
      </Campo>

      <input className="btn-reservar" type="submit" value={enviando ? "ENVIANDO..." : textoBoton} disabled={enviando} />
    </form>
  );
}

export default function Reservas() {
  const { usuario } = useAuth();
  const esPersonal = ["admin", "mesero"].includes(usuario.rol);
  const esMesero = usuario.rol === "mesero";
  const esAdmin = usuario.rol === "admin";

  const [catalogo, setCatalogo] = useState({ zonas: [], meseros: [], horario: null });
  const [reservas, setReservas] = useState([]);
  const [filtros, setFiltros] = useState({ estadoReserva: "", fecha: "", mesero: "" });
  const [editando, setEditando] = useState(null);
  const [mostrarExito, setMostrarExito] = useState(false);
  const [aviso, setAviso] = useState({ tipo: "", texto: "" });
  const [cargando, setCargando] = useState(true);

  const mostrarAviso = (tipo, texto) => setAviso({ tipo, texto });

  const cargarReservas = useCallback(async () => {
    try {
      const parametros = new URLSearchParams();
      if (filtros.estadoReserva) parametros.set("estadoReserva", filtros.estadoReserva);
      if (filtros.fecha) parametros.set("fecha", filtros.fecha);
      if (esAdmin && filtros.mesero) parametros.set("mesero", filtros.mesero);
      const lista = await api.get(`/reservas?${parametros.toString()}`);
      setReservas(lista);
    } catch (e) {
      mostrarAviso("error", e.message);
    } finally {
      setCargando(false);
    }
  }, [filtros, esAdmin]);

  useEffect(() => {
    api.get("/catalogo", { auth: false }).then(setCatalogo).catch((e) => mostrarAviso("error", e.message));
  }, []);
  useEffect(() => {
    cargarReservas();
  }, [cargarReservas]);

  async function crear(datos) {
    await api.post("/reservas", datos);
    setMostrarExito(true);
    cargarReservas();
  }

  async function guardarEdicion(datos) {
    const { nombreCliente, telefono, correo, zona, personas, mesero, fecha, hora, mensaje } = datos;
    await api.patch(`/reservas/${editando.id}`, { nombreCliente, telefono, correo, zona, personas: Number(personas), mesero, fecha, hora, mensaje });
    setEditando(null);
    mostrarAviso("exito", "Reserva actualizada correctamente");
    cargarReservas();
  }

  async function cambiarEstado(reserva, estadoReserva) {
    try {
      await api.patch(`/reservas/${reserva.id}`, { estadoReserva });
      mostrarAviso("exito", `Reserva #${reserva.id} marcada como ${estadoReserva}`);
      cargarReservas();
    } catch (e) {
      mostrarAviso("error", e.message);
    }
  }

  async function eliminar(reserva) {
    if (!window.confirm(`¿Eliminar la reserva de ${reserva.nombreCliente} (${formatoFecha(reserva.fecha)} ${reserva.hora})?`)) return;
    try {
      await api.delete(`/reservas/${reserva.id}`);
      mostrarAviso("exito", "Reserva eliminada");
      cargarReservas();
    } catch (e) {
      mostrarAviso("error", e.message);
    }
  }

  async function descargarPdf() {
    try {
      const parametros = new URLSearchParams();
      if (filtros.estadoReserva) parametros.set("estadoReserva", filtros.estadoReserva);
      if (filtros.fecha) parametros.set("fecha", filtros.fecha);
      if (esAdmin && filtros.mesero) parametros.set("mesero", filtros.mesero);
      await api.descargarPdf(`/reportes/reservas?${parametros.toString()}`, "reporte-reservas.pdf");
    } catch (e) {
      mostrarAviso("error", e.message);
    }
  }

  const inicialNueva = {
    nombreCliente: usuario.nombre, telefono: "", correo: usuario.email,
    zona: "", personas: 2, mesero: "", fecha: "", hora: "", mensaje: "",
  };

  return (
    <div>
      <section id="reservas" className="reservas-section">
        <h2 className="titulo-reservas">reserva tu mesa</h2>
        <p className="subtitulo-reservas">Sabor · Tradición · Bolivia</p>

        <FormReserva inicial={{ ...inicialNueva, mesero: usuario.meseroAsignado || "" }} catalogo={catalogo} textoBoton="RESERVAR" onGuardar={crear} meseroFijo={esMesero ? usuario.meseroAsignado : undefined} />
      </section>

      <section className="pagina pagina-tabla">
        <h2 className="titulo-seccion">
          {esAdmin ? "Todas las reservas" : esMesero ? `Mi agenda · ${usuario.meseroAsignado || "sin mesero asignado"}` : "Mis reservas"}
        </h2>
        {esMesero && !usuario.meseroAsignado && (
          <Alerta tipo="info">Tu usuario aún no tiene un mesero asignado. Pide al administrador que lo vincule en Panel → Usuarios.</Alerta>
        )}

        <div className="barra-herramientas">
          <select value={filtros.estadoReserva} onChange={(e) => setFiltros({ ...filtros, estadoReserva: e.target.value })}>
            <option value="">Todos los estados</option>
            {ESTADOS.map((e) => <option key={e} value={e}>{e}</option>)}
          </select>
          {esAdmin && (
            <select value={filtros.mesero} onChange={(e) => setFiltros({ ...filtros, mesero: e.target.value })}>
              <option value="">Todos los meseros</option>
              {catalogo.meseros.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
          )}
          <input type="date" value={filtros.fecha} onChange={(e) => setFiltros({ ...filtros, fecha: e.target.value })} />
          {(filtros.estadoReserva || filtros.fecha || filtros.mesero) && (
            <button className="btn-sec" onClick={() => setFiltros({ estadoReserva: "", fecha: "", mesero: "" })}>Limpiar</button>
          )}
          {esPersonal && (
            <button className="btn-dorado" onClick={descargarPdf}>
              <i className="bi bi-file-earmark-pdf"></i> Reporte PDF
            </button>
          )}
        </div>

        <Alerta tipo={aviso.tipo || "info"}>{aviso.texto}</Alerta>

        <div className="tabla-scroll">
          <table className="tabla">
            <thead>
              <tr>
                <th>Fecha</th><th>Hora</th>{esPersonal && <th>Cliente</th>}
                <th>Zona</th><th>Pers.</th><th>Mesero</th><th>Estado</th><th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {reservas.map((r) => (
                <tr key={r.id}>
                  <td data-label="Fecha">{formatoFecha(r.fecha)}</td>
                  <td data-label="Hora">{r.hora}</td>
                  {esPersonal && <td data-label="Cliente">{r.nombreCliente}<br /><small>{r.telefono}</small></td>}
                  <td data-label="Zona">{r.zona}</td>
                  <td data-label="Personas">{r.personas}</td>
                  <td data-label="Mesero">{r.mesero || "Cualquiera"}</td>
                  <td data-label="Estado">
                    {esPersonal ? (
                      <select className={`estado estado-${r.estadoReserva}`} value={r.estadoReserva} onChange={(e) => cambiarEstado(r, e.target.value)}>
                        {ESTADOS.map((e) => <option key={e} value={e}>{e}</option>)}
                      </select>
                    ) : (
                      <span className={`etiqueta estado-${r.estadoReserva}`}>{r.estadoReserva}</span>
                    )}
                  </td>
                  <td data-label="Acciones" className="acciones">
                    {(esPersonal || r.estadoReserva === "pendiente") && (
                      <button title="Editar" className="btn-icono" onClick={() => setEditando(r)}><i className="bi bi-pencil-square"></i></button>
                    )}
                    {!esPersonal && ["pendiente", "confirmada"].includes(r.estadoReserva) && (
                      <button title="Cancelar reserva" className="btn-icono" onClick={() => cambiarEstado(r, "cancelada")}><i className="bi bi-x-circle"></i></button>
                    )}
                    <button title="Eliminar" className="btn-icono peligro" onClick={() => eliminar(r)}><i className="bi bi-trash"></i></button>
                  </td>
                </tr>
              ))}
              {!cargando && reservas.length === 0 && (
                <tr><td colSpan={esPersonal ? 8 : 7} className="estado-vacio">No hay reservas para mostrar</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {editando && (
        <Modal titulo={`Editar reserva #${editando.id}`} onCerrar={() => setEditando(null)} ancho={700}>
          <FormReserva
            inicial={{ ...editando, mesero: editando.mesero || "", mensaje: editando.mensaje || "" }}
            catalogo={catalogo}
            esEdicion
            textoBoton="GUARDAR CAMBIOS"
            onGuardar={guardarEdicion}
            meseroFijo={esMesero ? usuario.meseroAsignado : undefined}
          />
        </Modal>
      )}

      {mostrarExito && (
        <Modal titulo="✔ Formulario registrado" onCerrar={() => setMostrarExito(false)} ancho={380}>
          <p style={{ textAlign: "center" }}>Tu reserva fue enviada correctamente.</p>
          <button type="button" className="btn-dorado" style={{ display: "block", margin: "0 auto" }} onClick={() => setMostrarExito(false)}>
            Cerrar
          </button>
        </Modal>
      )}
    </div>
  );
}
