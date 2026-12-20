import { Request, Response, NextFunction } from "express";
import { faker } from "@faker-js/faker";
import Product from "../models/product";
import BadRequestError from "../errors/bad-request-error";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const createOrder = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { payment, email, phone, address, total, items } = req.body;

    if (!payment || !["card", "online"].includes(payment)) {
      throw new BadRequestError("Некорректный способ оплаты");
    }
    if (!email || !EMAIL_RE.test(email)) {
      throw new BadRequestError("Некорректный email");
    }
    if (!phone || !address) {
      throw new BadRequestError("Телефон и адрес обязательны");
    }
    if (typeof total !== "number" || total < 0) {
      throw new BadRequestError("Некорректная сумма");
    }
    if (!Array.isArray(items) || items.length === 0) {
      throw new BadRequestError("Список товаров пуст");
    }

    const products = await Product.find({ _id: { $in: items } });

    if (products.length !== items.length) {
      throw new BadRequestError("Один или несколько товаров не найдены");
    }
    if (products.some((p) => p.price === null)) {
      throw new BadRequestError("Некоторые товары не продаются");
    }

    const sum = products.reduce((acc, p) => acc + (p.price ?? 0), 0);
    if (sum !== total) {
      throw new BadRequestError(
        "Сумма заказа не совпадает со стоимостью товаров",
      );
    }

    const orderId = faker.string.uuid();
    res.status(200).json({ id: orderId, total });
  } catch (err) {
    next(err);
  }
};
