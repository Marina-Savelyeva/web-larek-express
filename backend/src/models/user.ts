import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  tokens: string[];
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const userSchema = new Schema<IUser>({
  name: {
    type: String,
    default: 'Пользователь',
    minlength: [2, 'Минимальная длина поля "name" - 2'],
  },
  email: {
    type: String,
    required: [true, 'Поле "email" должно быть заполнено'],
    unique: true,
    validate: {
      validator: (v: string) => EMAIL_RE.test(v),
      message: 'Некорректный email',
    },
  },
  password: {
    type: String,
    required: [true, 'Поле "password" должно быть заполнено'],
    select: false,
  },
  tokens: {
    type: [String],
    default: [],
    select: false,
  },
});

export default mongoose.model<IUser>('user', userSchema);