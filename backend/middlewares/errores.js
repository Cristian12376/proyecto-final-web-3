
export const rutaNoEncontrada = (req, res) => {
  res.status(404).json({ mensaje: `Ruta no encontrada: ${req.method} ${req.originalUrl}` });
};

export const manejadorErrores = (error, req, res, next) => {
  console.error('Error:', error);
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ mensaje: 'El cuerpo de la petición no es un JSON válido' });
  }
  res.status(500).json({ mensaje: 'Error interno del servidor' });
};
