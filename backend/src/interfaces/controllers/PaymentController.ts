
import { Request, Response, NextFunction } from 'express';
import { PaymentService } from '../../application/services/PaymentService';

const paymentService = new PaymentService();

export const processPayment = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { orderId, amount, simulateFailure = false } = req.body;

    if (!req.user) {
      res.status(401).json({
        message: 'Unauthorized'
      });
      return;
    }

    if (req.user.role !== 'customer') {
      res.status(403).json({
        message: 'Only customers can make payments'
      });
      return;
    }

    if (typeof orderId !== 'string' || !orderId.trim()) {
      res.status(400).json({
        message: 'Order ID is required'
      });
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      res.status(400).json({
        message: 'Invalid payment amount'
      });
      return;
    }

    if (typeof simulateFailure !== 'boolean') {
      res.status(400).json({
        message: 'simulateFailure must be a boolean'
      });
      return;
    }

    const payment = await paymentService.processPayment(
      orderId,
      req.user.id,
      amount,
      simulateFailure
    );

    res.status(payment.status === 'success' ? 201 : 402).json({
      message: payment.status === 'success'
        ? 'Payment successful'
        : 'Payment failed',
      payment
    });

  } catch (error) {
    next(error);
  }
};
