import mongoose from 'mongoose';
import { env } from './env';

let memoryServer: { stop: () => Promise<boolean | void>; getUri: () => string } | null = null;

/**
 * Connects to MongoDB using MONGODB_URI, or falls back to mongodb-memory-server
 * when USE_IN_MEMORY_DB=true or local MongoDB is unavailable in development.
 */
export async function connectDatabase(): Promise<void> {
  mongoose.set('strictQuery', true);

  if (env.useInMemoryDb) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const server = await MongoMemoryServer.create();
    memoryServer = server;
    const uri = server.getUri();
    await mongoose.connect(uri);
    console.log(`[DB] Connected to in-memory MongoDB at ${uri}`);
    return;
  }

  try {
    await mongoose.connect(env.mongodbUri, { serverSelectionTimeoutMS: 4000 });
    console.log(`[DB] Connected to MongoDB: ${env.mongodbUri}`);
  } catch (err) {
    if (env.nodeEnv === 'development') {
      console.warn('[DB] Local MongoDB unavailable; starting mongodb-memory-server for development...');
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      const server = await MongoMemoryServer.create();
      memoryServer = server;
      const uri = server.getUri();
      await mongoose.connect(uri);
      console.log(`[DB] Connected to fallback in-memory MongoDB at ${uri}`);
      return;
    }
    throw err;
  }
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
