import app from './app';
import { env } from './config/env';
import { connectDB } from './config/db';

const startServer = async (): Promise<void> => {
  try {
    await connectDB(env.MONGO_URI);
  } catch (error) {
    console.error('Failed to connect to MongoDB. Continuing to start server...', error);
  }

  const PORT = Number(env.PORT) || 5000;
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
};

startServer();

