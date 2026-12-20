export const PORT = Number(process.env.PORT || 3000);
export const MONGO_URL =
  process.env.MONGO_URL || "mongodb://127.0.0.1:27017/weblarek";

export const JWT_ACCESS_SECRET =
  process.env.JWT_ACCESS_SECRET || "access-secret";
export const JWT_REFRESH_SECRET =
  process.env.JWT_REFRESH_SECRET || "refresh-secret";

export const ACCESS_TOKEN_EXPIRY =
  process.env.AUTH_ACCESS_TOKEN_EXPIRY || "10m";
export const REFRESH_TOKEN_EXPIRY =
  process.env.AUTH_REFRESH_TOKEN_EXPIRY || "7d";

export const TMP_DIR = process.env.TMP_DIR || "tmp";
export const PUBLIC_DIR = process.env.PUBLIC_DIR || "src/public";
