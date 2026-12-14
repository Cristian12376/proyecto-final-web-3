import { evaluarPassword } from './password';

export const REGEX_NOMBRE_COMPLETO = /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü]+(\s+[A-Za-zÁÉÍÓÚáéíóúÑñÜü]+)+$/;
export const REGEX_TELEFONO = /^\d{8,9}$/;
export const REGEX_EMAIL = /^\S+@\S+\.\S+$/;

export const hoyISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export function validarRegistro({ nombre, email, password, confirmar, captchaTexto }) {
  const e = {};
  if (!REGEX_NOMBRE_COMPLETO.test(nombre.trim())) e.nombre = 'Ingresa tu nombre completo (nombre y apellido, solo letras)';
  if (!REGEX_EMAIL.test(email.trim())) e.email = 'Ingresa un correo electrónico válido';
  if (evaluarPassword(password).nivel === 'débil') e.password = 'La contraseña es débil: mejórala para continuar';
  if (confirmar !== password) e.confirmar = 'Las contraseñas no coinciden';
  if (!captchaTexto.trim()) e.captchaTexto = 'Escribe el texto de la imagen';
  return e;
}

export function validarLogin({ email, password, captchaTexto }) {
  const e = {};
  if (!REGEX_EMAIL.test(email.trim())) e.email = 'Ingresa un correo electrónico válido';
  if (!password) e.password = 'Ingresa tu contraseña';
  if (!captchaTexto.trim()) e.captchaTexto = 'Escribe el texto de la imagen';
  return e;
}

export function validarNuevaPassword({ password, confirmar }) {
  const e = {};
  if (evaluarPassword(password).nivel === 'débil') e.password = 'La contraseña es débil: mejórala para continuar';
  if (confirmar !== password) e.confirmar = 'Las contraseñas no coinciden';
  return e;
}

export function validarReserva(d, { horario, esEdicion = false } = {}) {
  const e = {};
  if (!REGEX_NOMBRE_COMPLETO.test(d.nombreCliente.trim())) e.nombreCliente = 'Por favor ingresa el nombre completo';
  if (!REGEX_TELEFONO.test(d.telefono.trim())) e.telefono = 'Número inválido: usa solo dígitos (8 o 9)';
  if (!REGEX_EMAIL.test(d.correo.trim())) e.correo = 'Ingresa correctamente tu correo electrónico';
  if (!d.zona) e.zona = 'Selecciona una zona';
  if (!Number.isInteger(Number(d.personas)) || Number(d.personas) < 1 || Number(d.personas) > 20) e.personas = 'Indica entre 1 y 20 personas';
  if (!d.fecha) e.fecha = 'Selecciona una fecha';
  else if (!esEdicion && d.fecha < hoyISO()) e.fecha = 'La fecha no puede ser anterior a hoy';
  if (!d.hora) e.hora = 'Selecciona una hora';
  else if (horario && (d.hora < horario.apertura || d.hora > horario.cierre))
    e.hora = `Atendemos de ${horario.apertura} a ${horario.cierre}`;
  if (d.mensaje && d.mensaje.length > 300) e.mensaje = 'Máximo 300 caracteres';
  return e;
}

export function validarPlato(d) {
  const e = {};
  if (d.nombre.trim().length < 2) e.nombre = 'El nombre debe tener al menos 2 caracteres';
  if (!d.categoria.trim()) e.categoria = 'La categoría es obligatoria';
  if (!(Number(d.precio) > 0)) e.precio = 'El precio debe ser mayor a 0';
  if (!Number.isInteger(Number(d.stock)) || Number(d.stock) < 0 || d.stock === '') e.stock = 'Las porciones deben ser un entero ≥ 0';
  if (d.imagen && !/^https?:\/\/\S+$/.test(d.imagen.trim())) e.imagen = 'Debe ser una URL válida (http/https)';
  if (d.descripcion && d.descripcion.length > 300) e.descripcion = 'Máximo 300 caracteres';
  return e;
}

export function validarUsuario(d, { esEdicion }) {
  const e = {};
  if (!REGEX_NOMBRE_COMPLETO.test(d.nombre.trim())) e.nombre = 'Ingresa nombre y apellido (solo letras)';
  if (!REGEX_EMAIL.test(d.email.trim())) e.email = 'Ingresa un correo electrónico válido';
  if (d.rol === 'mesero' && !d.meseroAsignado) e.meseroAsignado = 'Selecciona el mesero de la agenda';
  if ((!esEdicion || d.password) && evaluarPassword(d.password).nivel === 'débil') e.password = 'La contraseña es débil';
  return e;
}
