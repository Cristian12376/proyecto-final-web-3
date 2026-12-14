import { Usuario, Plato, Reserva } from '../modelos/index.js';
import { encriptarPassword } from './password.js';
import { fechaLocal } from './fechas.js';

export async function cargarSemilla() {
  if ((await Usuario.count()) === 0) {
    await Usuario.bulkCreate([
      { nombre: 'Administrador Miccos', email: 'admin@miccos.com', rol: 'admin', password: await encriptarPassword('Admin#2026Miccos') },
      { nombre: 'Mesero Miccos', email: 'mesero@miccos.com', rol: 'mesero', meseroAsignado: 'Mesero 1', password: await encriptarPassword('Mesero#2026Miccos') },
      { nombre: 'Cliente Miccos', email: 'cliente@miccos.com', rol: 'cliente', password: await encriptarPassword('Cliente#2026Miccos') },
    ]);
    console.log('Usuarios de prueba creados (ver README)');
  }

  for (const [n, nombre] of [[2, 'Segundo Mesero'], [3, 'Tercer Mesero']]) {
    await Usuario.findOrCreate({
      where: { email: `mesero${n}@miccos.com` },
      defaults: { nombre, rol: 'mesero', meseroAsignado: `Mesero ${n}`, password: await encriptarPassword('Mesero#2026Miccos') },
    });
  }

  if ((await Plato.count()) === 0) {
    const P = 'Platos principales';
    const S = 'Sopas';
    const D = 'Salteñas y desayunos';
    const B = 'Bebidas';
    const T = 'Postres';
    await Plato.bulkCreate([
      { nombre: 'Pique macho', categoria: P, precio: 70, stock: 20, descripcion: 'Trozos de carne y salchicha con papas fritas, locoto, cebolla, tomate y huevo cocido.' },
      { nombre: 'Silpancho', categoria: P, precio: 45, stock: 25, descripcion: 'Carne apanada sobre arroz y papa, cubierta con huevo frito y salsa de tomate y cebolla.' },
      { nombre: 'Fricasé paceño', categoria: P, precio: 50, stock: 18, descripcion: 'Cerdo en caldo amarillo de ají, con mote y chuño.' },
      { nombre: 'Sajta de pollo', categoria: P, precio: 45, stock: 15, descripcion: 'Pollo en salsa de ají amarillo con papa, chuño y arroz.' },
      { nombre: 'Charquekan', categoria: P, precio: 55, stock: 12, descripcion: 'Charque de llama o res con mote, huevo, queso y papa.' },
      { nombre: 'Plato paceño', categoria: P, precio: 40, stock: 20, descripcion: 'Choclo, queso, habas, papa y llajwa; el clásico de La Paz.' },
      { nombre: 'Chicharrón de cerdo', categoria: P, precio: 60, stock: 14, descripcion: 'Cerdo frito crocante con mote, papa y llajwa.' },
      { nombre: 'Chairo paceño', categoria: S, precio: 30, stock: 30, descripcion: 'Sopa espesa de chuño, carne, verduras y trigo; típica del altiplano.' },
      { nombre: 'Sopa de maní', categoria: S, precio: 28, stock: 25, descripcion: 'Crema de maní con fideo, papa frita y trozos de carne.' },
      { nombre: 'Falso conejo', categoria: S, precio: 45, stock: 10, descripcion: 'Estofado de hígado de res con papa, arroz y salsa de tomate.' },
      { nombre: 'Salteña de carne', categoria: D, precio: 12, stock: 60, descripcion: 'Empanada jugosa de carne con papa, arvejas y salsa dulce picante.' },
      { nombre: 'Salteña de pollo', categoria: D, precio: 12, stock: 60, descripcion: 'Salteña rellena de pollo en jugo suave y especiado.' },
      { nombre: 'Api con pastel', categoria: D, precio: 15, stock: 30, descripcion: 'Bebida caliente de maíz morado con pastel frito de queso.' },
      { nombre: 'Mocochinchi', categoria: B, precio: 10, stock: 40, descripcion: 'Refresco de durazno deshidratado con canela y clavo, servido frío.' },
      { nombre: 'Chicha cochabambina', categoria: B, precio: 15, stock: 25, descripcion: 'Bebida tradicional de maíz fermentado, servida bien fría.' },
      { nombre: 'Helado de canela', categoria: T, precio: 12, stock: 30, descripcion: 'Helado artesanal de canela, postre tradicional paceño.' },
      { nombre: 'Buñuelos con miel', categoria: T, precio: 15, stock: 20, descripcion: 'Buñuelos fritos y crocantes con miel de caña.' },
    ]);
    console.log('Platos de ejemplo creados');
  }

  if ((await Reserva.count()) === 0) {
    const cliente = await Usuario.findOne({ where: { email: 'cliente@miccos.com' } });
    const hoy = new Date();
    const dia = (n) => { const d = new Date(hoy); d.setDate(d.getDate() + n); return fechaLocal(d); };

    const ejemplos = [
      ['Carlos Mamani', '70123456', 'Salón principal', 4, 'Mesero 1', -75, '12:00', 'completada'],
      ['Luis Quispe', '71234567', 'Terraza', 2, 'Mesero 2', -70, '13:00', 'completada'],
      ['Jorge Condori', '72345678', 'Salón familiar', 8, 'Mesero 3', -62, '14:00', 'completada'],
      ['Mario Flores', '73456789', 'Salón principal', 3, 'Mesero 1', -50, '12:30', 'completada'],
      ['Pedro Choque', '74567890', 'Zona VIP', 6, 'Mesero 2', -45, '20:00', 'cancelada'],
      ['Diego Rojas', '75678901', 'Terraza', 2, 'Mesero 3', -38, '19:00', 'completada'],
      ['Andrés Vargas', '76789012', 'Salón familiar', 10, 'Mesero 1', -30, '13:30', 'completada'],
      ['Raúl Poma', '77890123', 'Salón principal', 5, 'Mesero 2', -22, '12:00', 'completada'],
      ['Sergio Limachi', '78901234', 'Terraza', 4, 'Mesero 3', -15, '20:30', 'completada'],
      ['Iván Salazar', '60123456', 'Salón principal', 2, 'Mesero 1', -9, '19:30', 'cancelada'],
      ['Hugo Mendoza', '61234567', 'Zona VIP', 6, 'Mesero 2', -4, '21:00', 'completada'],
      ['Óscar Huanca', '62345678', 'Salón familiar', 7, 'Mesero 3', 1, '13:00', 'confirmada'],
      ['Walter Apaza', '63456789', 'Terraza', 3, 'Mesero 1', 2, '12:30', 'confirmada'],
      ['Fabián Nina', '64567890', 'Salón principal', 4, 'Mesero 2', 3, '20:00', 'pendiente'],
      ['Cliente Miccos', '65678901', 'Salón familiar', 6, 'Mesero 3', 5, '14:30', 'pendiente'],
    ];
    await Reserva.bulkCreate(
      ejemplos.map(([nombreCliente, telefono, zona, personas, mesero, desfase, hora, estadoReserva]) => ({
        nombreCliente, telefono, zona, personas, mesero, hora, estadoReserva,
        correo: 'cliente@miccos.com',
        fecha: dia(desfase),
        usuarioId: cliente?.id ?? null,
      }))
    );
    console.log('Reservas de ejemplo creadas');
  }
}
