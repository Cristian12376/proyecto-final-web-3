import { Usuario } from './usuarioModelo.js';
import { Plato } from './platoModelo.js';
import { Reserva } from './reservaModelo.js';
import { LogAcceso } from './logAccesoModelo.js';

Usuario.hasMany(Reserva, { foreignKey: 'usuarioId', constraints: false });
Reserva.belongsTo(Usuario, { foreignKey: 'usuarioId', constraints: false });

export { Usuario, Plato, Reserva, LogAcceso };
