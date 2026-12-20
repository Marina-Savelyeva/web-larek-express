import { Router } from 'express';
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/product';
import {
  validateProductBody,
  validateProductUpdateBody,
  validateObjId,
} from '../validators/product';
import auth from '../middlewares/auth';

const productRouter = Router();

productRouter.get('/', getProducts);
productRouter.post('/', auth, validateProductBody, createProduct);
productRouter.patch(
  '/:productId',
  auth,
  validateObjId,
  validateProductUpdateBody,
  updateProduct
);
productRouter.delete(
  '/:productId',
  auth,
  validateObjId,
  deleteProduct
);

export default productRouter;