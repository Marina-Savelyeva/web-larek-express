import { Request, Response, NextFunction } from 'express';
import { Error as MongooseError } from 'mongoose';
import fs from 'fs/promises';
import path from 'path';
import Product from '../models/product';
import BadRequestError from '../errors/bad-request-error';
import NotFoundError from '../errors/not-found-error';
import { TMP_DIR, PUBLIC_DIR } from '../config';

export const getProducts = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const products = await Product.find({});
    res.json({ items: products, total: products.length });
  } catch (err) {
    next(err);
  }
};

export const createProduct = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { title, image, category, description, price } = req.body;

    const fileName = image.fileName.replace('/images/', '');
    const srcPath = path.join(process.cwd(), TMP_DIR, fileName);
    const destPath = path.join(process.cwd(), PUBLIC_DIR, 'images', fileName);

    await fs.copyFile(srcPath, destPath);

    const product = await Product.create({
      title,
      image,
      category,
      description,
      price,
    });

    res.status(201).json(product);
  } catch (err) {
    if (err instanceof MongooseError.ValidationError) {
      return next(new BadRequestError(err.message));
    }
    next(err);
  }
};

export const updateProduct = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { productId } = req.params;
    const update = req.body;

    if (update.image?.fileName) {
      const fileName = update.image.fileName.replace('/images/', '');
      const srcPath = path.join(process.cwd(), TMP_DIR, fileName);
      const destPath = path.join(process.cwd(), PUBLIC_DIR, 'images', fileName);
      await fs.copyFile(srcPath, destPath);
    }

    const product = await Product.findByIdAndUpdate(productId, update, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      throw new NotFoundError('Товар не найден');
    }

    res.status(200).json(product);
  } catch (err) {
    if (err instanceof MongooseError.ValidationError) {
      return next(new BadRequestError(err.message));
    }
    next(err);
  }
};

export const deleteProduct = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { productId } = req.params;

    const product = await Product.findOneAndDelete({ _id: productId });

    if (!product) {
      throw new NotFoundError('Товар не найден');
    }

    res.status(200).json(product);
  } catch (err) {
    next(err);
  }
};