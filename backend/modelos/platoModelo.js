import { DataTypes } from 'sequelize';
import { sequelize } from '../config/bd.js';

export const Plato = sequelize.define('platos', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nombre: { type: DataTypes.STRING(100), allowNull: false },
  descripcion: { type: DataTypes.STRING(300), allowNull: true },
  categoria: { type: DataTypes.STRING(60), allowNull: false, defaultValue: 'Platos principales' },
  precio: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  stock: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  imagen: { type: DataTypes.STRING(500), allowNull: true },
  estado: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
});
