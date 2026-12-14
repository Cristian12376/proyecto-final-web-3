import { DataTypes } from 'sequelize';
import { sequelize } from '../config/bd.js';

export const Reserva = sequelize.define('reservas', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  usuarioId: { type: DataTypes.INTEGER, allowNull: true },
  nombreCliente: { type: DataTypes.STRING(100), allowNull: false },
  telefono: { type: DataTypes.STRING(15), allowNull: false },
  correo: { type: DataTypes.STRING(120), allowNull: false },
  zona: { type: DataTypes.STRING(60), allowNull: false },
  personas: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 2 },
  mesero: { type: DataTypes.STRING(60), allowNull: true },
  fecha: { type: DataTypes.DATEONLY, allowNull: false },
  hora: { type: DataTypes.STRING(5), allowNull: false },
  mensaje: { type: DataTypes.STRING(300), allowNull: true },
  estadoReserva: {
    type: DataTypes.ENUM('pendiente', 'confirmada', 'completada', 'cancelada'),
    allowNull: false,
    defaultValue: 'pendiente',
  },
  estado: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
});
