import { createApp } from './app';
import { connectDB } from './config/db';
import { env } from './config/env';

async function bootstrap() {
  await connectDB();
  const app = createApp();
  app.listen(env.port, () => {
    console.log(`[server] Multi-Vendor E-Commerce API running on http://localhost:${env.port}`);
    console.log(`[docs]   Swagger UI available at http://localhost:${env.port}/api-docs`);
  });
}

bootstrap().catch((err) => {
  console.error('[server] failed to start:', err);
  process.exit(1);
});
