import cron from 'node-cron';
import fs from 'fs/promises';
import path from 'path';
import { TMP_DIR } from '../config';

const tmpDir = path.join(process.cwd(), TMP_DIR);
const MAX_AGE_MS = 24 * 60 * 60 * 1000;

const cleanupTmp = async () => {
  try {
    const entries = await fs.readdir(tmpDir, { withFileTypes: true });
    const now = Date.now();

    for (const entry of entries) {
      if (!entry.isFile()) continue;

      const filePath = path.join(tmpDir, entry.name);
      const stats = await fs.stat(filePath);

      if (now - stats.mtimeMs > MAX_AGE_MS) {
        await fs.unlink(filePath);
      }
    }
  } catch (err) {
    console.error('Ошибка очистки tmp:', err);
  }
};

export const startCleanupCron = () => {
  cron.schedule('0 * * * *', cleanupTmp);
};