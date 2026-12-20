import { Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/user";
import ConflictError from "../errors/conflict-error";
import NotFoundError from "../errors/not-found-error";
import UnauthorizedError from "../errors/unauthorized-error";
import {
  generateAccessToken,
  generateRefreshToken,
  getRefreshCookieMaxAge,
} from "../utils/tokens";
import { JWT_ACCESS_SECRET, JWT_REFRESH_SECRET } from "../config";

const REFRESH_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: false,
  path: "/",
};

// POST /auth/register
export const register = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { name, email, password } = req.body;

    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hash });

    const accessToken = generateAccessToken(user._id.toString());
    const refreshToken = generateRefreshToken(user._id.toString());

    await User.findByIdAndUpdate(user._id, { $push: { tokens: refreshToken } });

    res.cookie("refreshToken", refreshToken, {
      ...REFRESH_COOKIE_OPTIONS,
      maxAge: getRefreshCookieMaxAge(),
    });

    res.status(201).json({
      user: { email: user.email, name: user.name },
      success: true,
      accessToken,
    });
  } catch (err) {
    next(err);
  }
};

// POST /auth/login
export const login = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select("+password +tokens");
    if (!user) {
      throw new UnauthorizedError("Неправильные email или пароль");
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new UnauthorizedError("Неправильные email или пароль");
    }

    const accessToken = generateAccessToken(user._id.toString());
    const refreshToken = generateRefreshToken(user._id.toString());

    user.tokens.push(refreshToken);
    await user.save();

    res.cookie("refreshToken", refreshToken, {
      ...REFRESH_COOKIE_OPTIONS,
      maxAge: getRefreshCookieMaxAge(),
    });

    res.status(200).json({
      user: { email: user.email, name: user.name },
      success: true,
      accessToken,
    });
  } catch (err) {
    next(err);
  }
};

// GET /auth/token
export const refreshAccessToken = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const token = req.cookies?.refreshToken;
    if (!token) {
      throw new UnauthorizedError("Refresh token отсутствует");
    }

    let payload: { _id: string };
    try {
      payload = jwt.verify(token, JWT_REFRESH_SECRET) as { _id: string };
    } catch {
      throw new UnauthorizedError("Невалидный или просроченный refresh token");
    }

    const user = await User.findById(payload._id).select("+tokens");
    if (!user) {
      throw new NotFoundError("Пользователь не найден");
    }
    if (!user.tokens.includes(token)) {
      throw new UnauthorizedError("Refresh token не найден");
    }

    const newAccessToken = generateAccessToken(user._id.toString());
    const newRefreshToken = generateRefreshToken(user._id.toString());

    user.tokens = user.tokens.filter((t) => t !== token);
    user.tokens.push(newRefreshToken);
    await user.save();

    res.cookie("refreshToken", newRefreshToken, {
      ...REFRESH_COOKIE_OPTIONS,
      maxAge: getRefreshCookieMaxAge(),
    });

    res.status(200).json({
      user: { email: user.email, name: user.name },
      success: true,
      accessToken: newAccessToken,
    });
  } catch (err) {
    next(err);
  }
};

// GET /auth/logout
export const logout = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const token = req.cookies?.refreshToken;
    if (!token) {
      throw new UnauthorizedError("Refresh token отсутствует");
    }

    let payload: { _id: string };
    try {
      payload = jwt.verify(token, JWT_REFRESH_SECRET) as { _id: string };
    } catch {
      throw new UnauthorizedError("Невалидный refresh token");
    }

    const user = await User.findById(payload._id).select("+tokens");
    if (!user) {
      throw new NotFoundError("Пользователь не найден");
    }

    user.tokens = user.tokens.filter((t) => t !== token);
    await user.save();

    res.clearCookie("refreshToken", REFRESH_COOKIE_OPTIONS);

    res.status(200).json({ success: true });
  } catch (err) {
    next(err);
  }
};

// GET /auth/user
export const getCurrentUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new UnauthorizedError("Требуется access token");
    }

    const token = authHeader.slice(7);
    let payload: { _id: string };
    try {
      payload = jwt.verify(token, JWT_ACCESS_SECRET) as { _id: string };
    } catch {
      throw new UnauthorizedError("Невалидный access token");
    }

    const user = await User.findById(payload._id);
    if (!user) {
      throw new NotFoundError("Пользователь не найден");
    }

    res.status(200).json({
      user: { email: user.email, name: user.name },
      success: true,
    });
  } catch (err) {
    next(err);
  }
};
