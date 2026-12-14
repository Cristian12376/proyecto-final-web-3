import { DataTypes } from 'sequelize';
import { sequelize } from '../config/bd.js';

export const Usuario = sequelize.define('usuarios', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nombre: { type: DataTypes.STRING(100), allowNull: false },
  email: { type: DataTypes.STRING(120), allowNull: false, unique: true },
  password: { type: DataTypes.STRING(100), allowNull: false },
  rol: { type: DataTypes.ENUM('admin', 'mesero', 'cliente'), allowNull: false, defaultValue: 'cliente' },

  meseroAsignado: { type: DataTypes.STRING(60), allowNull: true },

  intentosFallidos: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  bloqueadoHasta: { type: DataTypes.DATE, allowNull: true },

  resetTokenHash: { type: DataTypes.STRING(64), allowNull: true },
  resetTokenExpira: { type: DataTypes.DATE, allowNull: true },

  estado: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
});
