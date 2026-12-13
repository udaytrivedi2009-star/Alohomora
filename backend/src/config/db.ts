import mongoose from 'mongoose';
import { env } from './env';

export async function connectDB(retries = 5, delayMs = 3000): Promise<typeof mongoose> {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const conn = await mongoose.connect(env.mongoUri);
      console.log(`[db] connected: ${conn.connection.host}/${conn.connection.name}`);
      return conn;
    } catch (err) {
      console.error(`[db] connection attempt ${attempt}/${retries} failed:`, (err as Error).message);
      if (attempt === retries) throw err;
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
  throw new Error('unreachable');
}

export async function disconnectDB(): Promise<void> {
  await mongoose.disconnect();
  console.log('[db] disconnected');
}
