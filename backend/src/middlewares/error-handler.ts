import { Request, Response, NextFunction } from 'express';
import { isCelebrateError } from 'celebrate';
import BadRequestError from '../errors/bad-request-error';
import NotFoundError from '../errors/not-found-error';
import ConflictError from '../errors/conflict-error';
import UnauthorizedError from '../errors/unauthorized-error';

const errorHandler = (
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  if (isCelebrateError(err)) {
    const details = err.details.get('body') || err.details.get('params');
    const message = details?.details[0]?.message || 'Некорректные данные';
    return res.status(400).json({ message });
  }

  if (
    err instanceof BadRequestError ||
    err instanceof NotFoundError ||
    err instanceof ConflictError ||
    err instanceof UnauthorizedError
  ) {
    return res.status(err.statusCode).json({ message: err.message });
  }

  if (err instanceof Error && err.message.includes('E11000')) {
    return res.status(409).json({ message: 'Значение уже существует' });
  }

  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: err.message });
  }

  return res.status(500).json({ message: 'На сервере произошла ошибка' });
};

export default errorHandler;