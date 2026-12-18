import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/eventify',
  jwtSecret: process.env.JWT_SECRET || 'eventify_dev_jwt_secret_key_2026',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  qrSecret: process.env.QR_SECRET || 'eventify_dev_qr_secret_key_2026',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:4200',
  useInMemoryDb: process.env.USE_IN_MEMORY_DB === 'true',
};
