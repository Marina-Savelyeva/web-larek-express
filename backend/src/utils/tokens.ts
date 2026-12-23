import jwt from 'jsonwebtoken';
import ms, { StringValue } from 'ms';
import {
  JWT_ACCESS_SECRET,
  JWT_REFRESH_SECRET,
  ACCESS_TOKEN_EXPIRY,
  REFRESH_TOKEN_EXPIRY,
} from '../config';

export const generateAccessToken = (userId: string) =>
  jwt.sign({ _id: userId }, JWT_ACCESS_SECRET, {
    expiresIn: ACCESS_TOKEN_EXPIRY as StringValue,
  });

export const generateRefreshToken = (userId: string) =>
  jwt.sign({ _id: userId }, JWT_REFRESH_SECRET, {
    expiresIn: REFRESH_TOKEN_EXPIRY as StringValue,
  });

export const getRefreshCookieMaxAge = () =>
  ms(REFRESH_TOKEN_EXPIRY as StringValue);