import { DataTypes } from 'sequelize';
import { sequelize } from '../config/bd.js';

export const LogAcceso = sequelize.define('logs_acceso', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  usuarioId: { type: DataTypes.INTEGER, allowNull: true },
  usuario: { type: DataTypes.STRING(120), allowNull: false },
  ip: { type: DataTypes.STRING(60), allowNull: false },
  evento: { type: DataTypes.ENUM('ingreso', 'salida', 'fallido'), allowNull: false },
  navegador: { type: DataTypes.STRING(120), allowNull: false },
  fecha: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
});
