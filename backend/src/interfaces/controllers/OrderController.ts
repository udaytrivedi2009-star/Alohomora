import { Request, Response, NextFunction } from 'express';
import { OrderService } from '../../application/services/OrderService';
import { AppError } from '../../application/errors/AppError';
import '../../interfaces/middleware/auth';

export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  private getParamId(req: Request): string {
    const id = req.params.id;
    if (typeof id === 'string') {
      return id;
    }
    if (Array.isArray(id) && id.length > 0) {
      return id[0];
    }
    throw new AppError(400, 'Invalid order ID parameter');
  }

  placeOrder = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new AppError(401, 'Unauthorized: authentication required');
      }
      const result = await this.orderService.placeOrder(req.user.id, req.body);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  };

  getMyOrders = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new AppError(401, 'Unauthorized: authentication required');
      }
      const orders = await this.orderService.getCustomerOrders(req.user.id);
      res.status(200).json({ orders });
    } catch (error) {
      next(error);
    }
  };

  getVendorOrders = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new AppError(401, 'Unauthorized: authentication required');
      }
      const orders = await this.orderService.getVendorOrders(req.user.id);
      res.status(200).json({ orders });
    } catch (error) {
      next(error);
    }
  };

  getAllOrders = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const orders = await this.orderService.getAllOrders();
      res.status(200).json({ orders });
    } catch (error) {
      next(error);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new AppError(401, 'Unauthorized: authentication required');
      }
      const id = this.getParamId(req);
      const order = await this.orderService.getOrderById(id, req.user.id, req.user.role);
      res.status(200).json({ order });
    } catch (error) {
      next(error);
    }
  };

  updateStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new AppError(401, 'Unauthorized: authentication required');
      }
      const id = this.getParamId(req);
      const order = await this.orderService.updateVendorOrderStatus(
        id,
        req.user.id,
        req.body.status
      );
      res.status(200).json({ order });
    } catch (error) {
      next(error);
    }
  };
}

