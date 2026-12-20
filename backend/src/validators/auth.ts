import { Joi, celebrate, Segments } from "celebrate";

export const validateRegisterBody = celebrate({
  [Segments.BODY]: Joi.object({
    name: Joi.string().min(2).optional(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
  }),
});

export const validateLoginBody = celebrate({
  [Segments.BODY]: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
  }),
});
