import app from './app';
import { env } from './config/env';
import { connectDB } from './config/db';

const startServer = async (): Promise<void> => {
  try {
    await connectDB(env.MONGO_URI);
  } catch (error) {
    console.error('Failed to connect to MongoDB:', error);
    process.exit(1);
  }

  const PORT = Number(env.PORT) || 5000;
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
};

startServer();
