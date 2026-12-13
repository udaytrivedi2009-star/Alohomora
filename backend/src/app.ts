import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import authRoutes from './interfaces/routes/auth.routes';
import productRoutes from './interfaces/routes/product.routes';
import orderRoutes from './interfaces/routes/order.routes';
import demoRoutes from './interfaces/routes/demo.routes';
import { errorHandler } from './interfaces/middleware/errorHandler';

const app: Application = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/demo', demoRoutes);

app.use(errorHandler);

export default app;
