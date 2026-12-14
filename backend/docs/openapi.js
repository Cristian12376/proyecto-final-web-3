
const seguro = [{ bearerAuth: [] }];
const json = (schema) => ({ 'application/json': { schema } });
const ok = (descripcion, schema) => ({ description: descripcion, content: schema ? json(schema) : undefined });
const err = (descripcion) => ({ description: descripcion, content: json({ $ref: '#/components/schemas/Error' }) });
const idParam = { name: 'id', in: 'path', required: true, schema: { type: 'integer', minimum: 1 } };
const respuestasProtegidas = {
  401: err('Sin sesión o token vencido'),
  403: err('Tu rol no tiene permiso'),
};

export const openapi = {
  openapi: '3.0.3',
  info: {
    title: 'API Miccos',
    version: '1.0.0',
    description:
      'API REST del restaurante Miccos (comida típica boliviana) (Node.js + Express + Sequelize + MySQL).\n\n' +
      '**Roles:** `admin` (todo), `mesero` (solo las reservas, estadísticas y reportes de SU agenda, según `meseroAsignado`) y `cliente` (sus propias reservas).\n\n' +
      '**Eliminación lógica:** los DELETE no borran filas; ponen `estado = false`.\n\n' +
      '**Flujo de autenticación:** `GET /auth/captcha` → `POST /auth/login` (con el texto del captcha) → usar el `token` en *Authorize*.',
  },
  servers: [{ url: 'http://localhost:3001/api', description: 'Servidor local' }],
  tags: [
    { name: 'Auth', description: 'Registro, login, CAPTCHA y recuperación de contraseña' },
    { name: 'Platos', description: 'Catálogo (CRUD con eliminación lógica)' },
    { name: 'Reservas', description: 'Reservas de mesa (CRUD con eliminación lógica)' },
    { name: 'Usuarios', description: 'Gestión de usuarios (solo admin)' },
    { name: 'Estadísticas y reportes', description: 'Datos para gráficos y PDF' },
    { name: 'Logs', description: 'Log de acceso (solo admin)' },
    { name: 'Catálogo', description: 'Zonas, meseros y horario' },
  ],
  components: {
    securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
    schemas: {
      Error: {
        type: 'object',
        properties: {
          mensaje: { type: 'string' },
          errores: { type: 'array', items: { type: 'object', properties: { campo: { type: 'string' }, mensaje: { type: 'string' } } } },
        },
      },
      Usuario: {
        type: 'object',
        properties: {
          id: { type: 'integer' }, nombre: { type: 'string' }, email: { type: 'string' },
          rol: { type: 'string', enum: ['admin', 'mesero', 'cliente'] }, meseroAsignado: { type: 'string', nullable: true, example: 'Mesero 1' }, estado: { type: 'boolean' }, bloqueado: { type: 'boolean' },
        },
      },
      Plato: {
        type: 'object',
        properties: {
          id: { type: 'integer' }, nombre: { type: 'string' }, descripcion: { type: 'string' }, categoria: { type: 'string' },
          precio: { type: 'number' }, stock: { type: 'integer' }, imagen: { type: 'string' }, estado: { type: 'boolean' },
        },
      },
      PlatoEntrada: {
        type: 'object',
        required: ['nombre', 'categoria', 'precio', 'stock'],
        properties: {
          nombre: { type: 'string', example: 'Pomada Capital' }, descripcion: { type: 'string' },
          categoria: { type: 'string', example: 'Platos principales' }, precio: { type: 'number', example: 55 },
          stock: { type: 'integer', example: 10 }, imagen: { type: 'string', example: 'https://ejemplo.com/foto.jpg' },
        },
      },
      Reserva: {
        type: 'object',
        properties: {
          id: { type: 'integer' }, usuarioId: { type: 'integer' }, nombreCliente: { type: 'string' }, telefono: { type: 'string' },
          correo: { type: 'string' }, zona: { type: 'string' }, mesero: { type: 'string', nullable: true },
          fecha: { type: 'string', format: 'date' }, hora: { type: 'string', example: '10:30' }, mensaje: { type: 'string' },
          estadoReserva: { type: 'string', enum: ['pendiente', 'confirmada', 'completada', 'cancelada'] }, estado: { type: 'boolean' },
        },
      },
      ReservaEntrada: {
        type: 'object',
        required: ['nombreCliente', 'telefono', 'correo', 'zona', 'fecha', 'hora'],
        properties: {
          nombreCliente: { type: 'string', example: 'Juan Pérez' }, telefono: { type: 'string', example: '70123456' },
          correo: { type: 'string', example: 'juan@gmail.com' }, zona: { type: 'string', example: 'Salón principal' }, personas: { type: 'integer', example: 4 },
          mesero: { type: 'string', example: 'Mesero 1' }, fecha: { type: 'string', format: 'date', example: '2030-01-15' },
          hora: { type: 'string', example: '10:30' }, mensaje: { type: 'string' },
        },
      },
    },
  },
  paths: {
    '/auth/captcha': {
      get: {
        tags: ['Auth'], summary: 'Genera un CAPTCHA (imagen SVG en base64 + id)',
        responses: { 200: ok('Captcha creado', { type: 'object', properties: { id: { type: 'string' }, imagen: { type: 'string' } } }) },
      },
    },
    '/auth/registro': {
      post: {
        tags: ['Auth'], summary: 'Registra un cliente (contraseña intermedia o fuerte, se guarda encriptada)',
        requestBody: {
          required: true,
          content: json({
            type: 'object', required: ['nombre', 'email', 'password', 'confirmar', 'captchaId', 'captchaTexto'],
            properties: {
              nombre: { type: 'string', example: 'Ana Gómez' }, email: { type: 'string', example: 'ana@gmail.com' },
              password: { type: 'string', example: 'MiClave#2026Ok' }, confirmar: { type: 'string', example: 'MiClave#2026Ok' },
              captchaId: { type: 'string' }, captchaTexto: { type: 'string' },
            },
          }),
        },
        responses: { 201: ok('Cuenta creada'), 400: err('Datos inválidos o CAPTCHA incorrecto'), 409: err('El correo ya existe') },
      },
    },
    '/auth/login': {
      post: {
        tags: ['Auth'], summary: 'Inicia sesión (CAPTCHA obligatorio; bloqueo tras 3 intentos fallidos)',
        requestBody: {
          required: true,
          content: json({
            type: 'object', required: ['email', 'password', 'captchaId', 'captchaTexto'],
            properties: {
              email: { type: 'string', example: 'admin@miccos.com' }, password: { type: 'string', example: 'Admin#2026Miccos' },
              captchaId: { type: 'string' }, captchaTexto: { type: 'string' },
            },
          }),
        },
        responses: {
          200: ok('Login correcto: devuelve token JWT y usuario'),
          400: err('CAPTCHA incorrecto / datos inválidos'),
          401: err('Credenciales incorrectas (incluye intentosRestantes)'),
          423: err('Cuenta bloqueada temporalmente (incluye segundosRestantes)'),
        },
      },
    },
    '/auth/logout': {
      post: { tags: ['Auth'], summary: 'Cierra sesión y registra el evento "salida" en el log', security: seguro, responses: { 200: ok('Sesión cerrada'), 401: err('Sin sesión') } },
    },
    '/auth/perfil': {
      get: { tags: ['Auth'], summary: 'Datos del usuario autenticado', security: seguro, responses: { 200: ok('Usuario'), 401: err('Sin sesión') } },
    },
    '/auth/olvide-password': {
      post: {
        tags: ['Auth'], summary: 'Solicita recuperar la contraseña (genera un enlace/token de 15 min)',
        requestBody: {
          required: true,
          content: json({ type: 'object', required: ['email', 'captchaId', 'captchaTexto'], properties: { email: { type: 'string' }, captchaId: { type: 'string' }, captchaTexto: { type: 'string' } } }),
        },
        responses: { 200: ok('Respuesta genérica (en modo desarrollo incluye enlaceDesarrollo)'), 400: err('CAPTCHA incorrecto') },
      },
    },
    '/auth/restablecer-password': {
      post: {
        tags: ['Auth'], summary: 'Define la nueva contraseña usando el token recibido',
        requestBody: {
          required: true,
          content: json({ type: 'object', required: ['token', 'password', 'confirmar'], properties: { token: { type: 'string' }, password: { type: 'string' }, confirmar: { type: 'string' } } }),
        },
        responses: { 200: ok('Contraseña actualizada'), 400: err('Token inválido/vencido o contraseña débil') },
      },
    },

    '/platos': {
      get: { tags: ['Platos'], summary: 'Lista los platos activos (público)', responses: { 200: ok('Lista', { type: 'array', items: { $ref: '#/components/schemas/Plato' } }) } },
      post: {
        tags: ['Platos'], summary: 'Crea un plato (admin)', security: seguro,
        requestBody: { required: true, content: json({ $ref: '#/components/schemas/PlatoEntrada' }) },
        responses: { 201: ok('Creado', { $ref: '#/components/schemas/Plato' }), 400: err('Datos inválidos'), ...respuestasProtegidas },
      },
    },
    '/platos/gestion': {
      get: {
        tags: ['Platos'], summary: 'Lista para administración: activos, eliminados o todos (admin)', security: seguro,
        parameters: [{ name: 'estado', in: 'query', schema: { type: 'string', enum: ['activos', 'eliminados', 'todos'], default: 'activos' } }],
        responses: { 200: ok('Lista', { type: 'array', items: { $ref: '#/components/schemas/Plato' } }), ...respuestasProtegidas },
      },
    },
    '/platos/{id}': {
      get: { tags: ['Platos'], summary: 'Obtiene un plato activo', parameters: [idParam], responses: { 200: ok('Plato', { $ref: '#/components/schemas/Plato' }), 404: err('No existe') } },
      patch: {
        tags: ['Platos'], summary: 'Actualiza un plato (admin)', security: seguro, parameters: [idParam],
        requestBody: { required: true, content: json({ $ref: '#/components/schemas/PlatoEntrada' }) },
        responses: { 200: ok('Actualizado', { $ref: '#/components/schemas/Plato' }), 400: err('Datos inválidos'), 404: err('No existe'), ...respuestasProtegidas },
      },
      delete: { tags: ['Platos'], summary: 'Eliminación LÓGICA (estado = false) (admin)', security: seguro, parameters: [idParam], responses: { 200: ok('Eliminado'), 404: err('No existe'), ...respuestasProtegidas } },
    },
    '/platos/{id}/restaurar': {
      patch: { tags: ['Platos'], summary: 'Restaura un plato eliminado (admin)', security: seguro, parameters: [idParam], responses: { 200: ok('Restaurado'), 404: err('No existe'), ...respuestasProtegidas } },
    },

    '/reservas': {
      get: {
        tags: ['Reservas'], summary: 'Lista reservas (cliente: las suyas; mesero: las de su agenda; admin: todas, filtrables por mesero)', security: seguro,
        parameters: [
          { name: 'fecha', in: 'query', schema: { type: 'string', format: 'date' } },
          { name: 'estadoReserva', in: 'query', schema: { type: 'string', enum: ['pendiente', 'confirmada', 'completada', 'cancelada'] } },
          { name: 'mesero', in: 'query', schema: { type: 'string' } },
        ],
        responses: { 200: ok('Lista', { type: 'array', items: { $ref: '#/components/schemas/Reserva' } }), 401: err('Sin sesión') },
      },
      post: {
        tags: ['Reservas'], summary: 'Crea una reserva (queda "pendiente")', security: seguro,
        requestBody: { required: true, content: json({ $ref: '#/components/schemas/ReservaEntrada' }) },
        responses: { 201: ok('Creada', { $ref: '#/components/schemas/Reserva' }), 400: err('Datos inválidos'), 409: err('Horario ocupado'), 401: err('Sin sesión') },
      },
    },
    '/reservas/{id}': {
      get: { tags: ['Reservas'], summary: 'Obtiene una reserva', security: seguro, parameters: [idParam], responses: { 200: ok('Reserva', { $ref: '#/components/schemas/Reserva' }), 403: err('No es tuya'), 404: err('No existe') } },
      patch: {
        tags: ['Reservas'], summary: 'Actualiza una reserva. Cliente: solo las suyas pendientes (o cancelarlas). Mesero/admin: todo, incluido estadoReserva',
        security: seguro, parameters: [idParam],
        requestBody: { required: true, content: json({ type: 'object', properties: { ...{ estadoReserva: { type: 'string', enum: ['pendiente', 'confirmada', 'completada', 'cancelada'] } }, hora: { type: 'string' }, fecha: { type: 'string' } } }) },
        responses: { 200: ok('Actualizada', { $ref: '#/components/schemas/Reserva' }), 400: err('Datos inválidos'), 403: err('Sin permiso'), 404: err('No existe'), 409: err('Horario ocupado') },
      },
      delete: { tags: ['Reservas'], summary: 'Eliminación LÓGICA de la reserva', security: seguro, parameters: [idParam], responses: { 200: ok('Eliminada'), 403: err('No es tuya'), 404: err('No existe') } },
    },

    '/usuarios': {
      get: {
        tags: ['Usuarios'], summary: 'Lista usuarios (admin)', security: seguro,
        parameters: [{ name: 'estado', in: 'query', schema: { type: 'string', enum: ['activos', 'eliminados', 'todos'], default: 'activos' } }],
        responses: { 200: ok('Lista', { type: 'array', items: { $ref: '#/components/schemas/Usuario' } }), ...respuestasProtegidas },
      },
      post: {
        tags: ['Usuarios'], summary: 'Crea un usuario con cualquier rol (admin)', security: seguro,
        requestBody: {
          required: true,
          content: json({ type: 'object', required: ['nombre', 'email', 'password', 'rol'], properties: { nombre: { type: 'string' }, email: { type: 'string' }, password: { type: 'string' }, rol: { type: 'string', enum: ['admin', 'mesero', 'cliente'] }, meseroAsignado: { type: 'string', description: 'Obligatorio si rol = mesero', example: 'Mesero 1' } } }),
        },
        responses: { 201: ok('Creado', { $ref: '#/components/schemas/Usuario' }), 400: err('Datos inválidos'), 409: err('Correo repetido'), ...respuestasProtegidas },
      },
    },
    '/usuarios/{id}': {
      patch: { tags: ['Usuarios'], summary: 'Edita nombre, correo, rol o contraseña (admin)', security: seguro, parameters: [idParam], responses: { 200: ok('Actualizado'), 404: err('No existe'), ...respuestasProtegidas } },
      delete: { tags: ['Usuarios'], summary: 'Eliminación LÓGICA (admin; no puede eliminarse a sí mismo)', security: seguro, parameters: [idParam], responses: { 200: ok('Eliminado'), 400: err('Operación no permitida'), 404: err('No existe'), ...respuestasProtegidas } },
    },
    '/usuarios/{id}/restaurar': {
      patch: { tags: ['Usuarios'], summary: 'Restaura un usuario eliminado', security: seguro, parameters: [idParam], responses: { 200: ok('Restaurado'), 404: err('No existe'), ...respuestasProtegidas } },
    },
    '/usuarios/{id}/desbloquear': {
      patch: { tags: ['Usuarios'], summary: 'Quita el bloqueo por intentos fallidos', security: seguro, parameters: [idParam], responses: { 200: ok('Desbloqueado'), 404: err('No existe'), ...respuestasProtegidas } },
    },

    '/estadisticas': {
      get: { tags: ['Estadísticas y reportes'], summary: 'Datos para los gráficos. Mesero: solo su agenda. Admin: global o de un mesero con ?mesero=', security: seguro,
        parameters: [{ name: 'mesero', in: 'query', description: 'Solo admin', schema: { type: 'string', enum: ['Mesero 1', 'Mesero 2', 'Mesero 3'] } }], responses: { 200: ok('Estadísticas'), ...respuestasProtegidas } },
    },
    '/reportes/reservas': {
      get: {
        tags: ['Estadísticas y reportes'], summary: 'Reporte PDF de reservas. Mesero: solo su agenda. Admin: todas o de un mesero', security: seguro,
        parameters: [
          { name: 'mesero', in: 'query', description: 'Solo admin', schema: { type: 'string' } },
          { name: 'estadoReserva', in: 'query', schema: { type: 'string', enum: ['pendiente', 'confirmada', 'completada', 'cancelada'] } },
          { name: 'fecha', in: 'query', schema: { type: 'string', format: 'date' } },
        ],
        responses: { 200: { description: 'Archivo PDF', content: { 'application/pdf': { schema: { type: 'string', format: 'binary' } } } }, ...respuestasProtegidas },
      },
    },
    '/reportes/platos': {
      get: {
        tags: ['Estadísticas y reportes'], summary: 'Reporte PDF de platos (admin)', security: seguro,
        responses: { 200: { description: 'Archivo PDF', content: { 'application/pdf': { schema: { type: 'string', format: 'binary' } } } }, ...respuestasProtegidas },
      },
    },

    '/logs': {
      get: {
        tags: ['Logs'], summary: 'Log de acceso: usuario, ip, evento, navegador, fecha y hora (admin)', security: seguro,
        parameters: [
          { name: 'evento', in: 'query', schema: { type: 'string', enum: ['ingreso', 'salida', 'fallido'] } },
          { name: 'usuario', in: 'query', schema: { type: 'string' }, description: 'Texto contenido en el correo' },
          { name: 'limite', in: 'query', schema: { type: 'integer', default: 200 } },
        ],
        responses: { 200: ok('Lista de eventos'), ...respuestasProtegidas },
      },
    },

    '/catalogo': {
      get: { tags: ['Catálogo'], summary: 'Zonas (con precio), meseros y horario de atención', responses: { 200: ok('Catálogo') } },
    },
  },
};
