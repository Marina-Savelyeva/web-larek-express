import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { JWT_ACCESS_SECRET } from '../config';
import UnauthorizedError from '../errors/unauthorized-error';

interface AuthRequest extends Request {
  user?: { _id: string };
}

const auth = (req: AuthRequest, _res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedError('Требуется access token');
    }

    const token = authHeader.slice(7);

    let payload: { _id: string };
    try {
      payload = jwt.verify(token, JWT_ACCESS_SECRET) as { _id: string };
    } catch {
      throw new UnauthorizedError('Невалидный или просроченный access token');
    }

    req.user = { _id: payload._id };
    next();
  } catch (err) {
    next(err);
  }
};

export default auth;