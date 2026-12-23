import mongoose, { Schema, Document } from "mongoose";
import fs from "fs/promises";
import path from "path";
import { PUBLIC_DIR } from "../config";

export interface IProduct extends Document {
  title: string;
  image: {
    fileName: string;
    originalName: string;
  };
  category: string;
  description?: string;
  price?: number | null;
}

const productSchema = new Schema<IProduct>({
  title: {
    type: String,
    unique: true,
    required: [true, 'Поле "title" должно быть заполнено'],
    minlength: [2, 'Минимальная длина поля "title" - 2'],
    maxlength: [30, 'Максимальная длина поля "title" - 30'],
  },
  image: {
    fileName: {
      type: String,
      required: [true, 'Поле "image.fileName" должно быть заполнено'],
    },
    originalName: {
      type: String,
      required: [true, 'Поле "image.originalName" должно быть заполнено'],
    },
  },
  category: {
    type: String,
    required: [true, 'Поле "category" должно быть заполнено'],
  },
  description: {
    type: String,
    required: false,
  },
  price: {
    type: Number,
    required: false,
    default: null,
  },
});

productSchema.post("findOneAndDelete", async function (doc) {
  if (!doc) return;

  const fileName = doc.image?.fileName?.replace("/images/", "");
  if (!fileName) return;

  const filePath = path.join(process.cwd(), PUBLIC_DIR, "images", fileName);

  try {
    await fs.unlink(filePath);
  } catch (err) {
    console.error("Ошибка удаления файла товара:", err);
  }
});

export default mongoose.model<IProduct>("product", productSchema);
