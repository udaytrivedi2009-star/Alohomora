
import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import { authRoutes } from './interfaces/routes/auth.routes';
import { errorHandler } from './interfaces/middleware/errorHandler';
import productRoutes from './interfaces/routes/product.routes';
import paymentRoutes from './interfaces/routes/payment.routes';

import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './config/swagger';

import authRoutes from './interfaces/routes/auth.routes';
import productRoutes from './interfaces/routes/product.routes';
import orderRoutes from './interfaces/routes/order.routes';
import demoRoutes from './interfaces/routes/demo.routes';
import { errorHandler } from './interfaces/middleware/errorHandler';

const app: Application = express();

app.use(cors());
app.use(express.json());

// Health Check
app.get('/api/health', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'ok' });
});


// Authentication Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/payments', paymentRoutes);

// Swagger Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Global Error Handler (keep this last)
app.use(errorHandler);

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/demo', demoRoutes);

app.use(errorHandler);

export default app;
