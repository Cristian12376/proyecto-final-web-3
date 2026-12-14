import { ZONAS, MESEROS, HORA_APERTURA, HORA_CIERRE } from '../config/catalogo.js';

export const obtenerCatalogo = (req, res) => {
  res.json({ zonas: ZONAS, meseros: MESEROS, horario: { apertura: HORA_APERTURA, cierre: HORA_CIERRE } });
};
