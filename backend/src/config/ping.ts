import { connectDB, disconnectDB } from './db';
connectDB(1).then(disconnectDB).catch(() => process.exit(1));
