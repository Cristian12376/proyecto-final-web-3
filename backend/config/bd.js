
import { Sequelize, DataTypes } from 'sequelize';
import mysql from 'mysql2/promise';
import { env } from './env.js';

export const sequelize = new Sequelize(env.db.nombre, env.db.usuario, env.db.password, {
  host: env.db.host,
  port: env.db.port,
  dialect: 'mysql',
  logging: false,
  define: {
    timestamps: false,
  },
});

export const conectaDB = async () => {
  try {
    const conexion = await mysql.createConnection({
      host: env.db.host,
      port: env.db.port,
      user: env.db.usuario,
      password: env.db.password,
    });
    await conexion.query(
      `CREATE DATABASE IF NOT EXISTS \`${env.db.nombre}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    await conexion.end();

    await sequelize.authenticate();
    console.log('Conectado con MySQL');

    await sequelize.sync();
    console.log('Modelos sincronizados');

    const qi = sequelize.getQueryInterface();
    const columnas = await qi.describeTable('usuarios');
    if (!columnas.meseroAsignado) {
      await qi.addColumn('usuarios', 'meseroAsignado', { type: DataTypes.STRING(60), allowNull: true });
      console.log('Columna meseroAsignado agregada a usuarios');
    }
  } catch (error) {
    console.log('Error de conexión con MySQL. ¿Está encendido MySQL en XAMPP?');
    console.log(error.message);
    process.exit(1);
  }
};
