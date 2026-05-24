export function notFoundHandler(_req, res) {
  res.status(404).json({ error: 'Recurso no encontrado' });
}

export function errorHandler(err, _req, res, _next) {
  console.error('[server]', err);
  res.status(500).json({ error: 'Error interno del servidor' });
}
