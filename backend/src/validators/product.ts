import { Joi, celebrate, Segments } from 'celebrate';

const imageSchema = Joi.object({
  fileName: Joi.string().required(),
  originalName: Joi.string().required(),
});

export const validateProductBody = celebrate({
  [Segments.BODY]: Joi.object({
    title: Joi.string().min(2).max(30).required(),
    image: imageSchema.required(),
    category: Joi.string().required(),
    description: Joi.string().optional(),
    price: Joi.number().allow(null).optional(),
  }),
});

export const validateProductUpdateBody = celebrate({
  [Segments.BODY]: Joi.object({
    title: Joi.string().min(2).max(30),
    image: imageSchema,
    category: Joi.string(),
    description: Joi.string().optional(),
    price: Joi.number().allow(null),
  }).min(1),
});

export const validateObjId = celebrate({
  [Segments.PARAMS]: Joi.object({
    productId: Joi.string().hex().length(24).required(),
  }),
});