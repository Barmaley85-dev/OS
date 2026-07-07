import { ErrorRequestHandler } from 'express';

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  console.error(err);
  const message = err instanceof Error ? err.message : 'Внутренняя ошибка сервера';
  res.status(500).json({ error: 'INTERNAL_ERROR', message });
};
