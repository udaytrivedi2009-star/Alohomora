import crypto from 'crypto';
import { PaymentMethod } from '../../domain/entities/Order';
import { IOrderRepository } from '../../domain/repositories/IOrderRepository';
import { BadRequestError, ForbiddenError, NotFoundError } from '../errors/AppError';

export interface MockPaymentInput {
  orderId: string;
  method: PaymentMethod;
  simulateOutcome?: 'success' | 'fail';
}

export class PaymentService {
  constructor(private readonly orders: IOrderRepository) {}

  async processMockPayment(customerId: string, input: MockPaymentInput) {
    const order = await this.orders.findById(input.orderId);
    if (!order) throw new NotFoundError('Order not found');
    if (order.customerId !== customerId) {
      throw new ForbiddenError('You can only pay for your own orders');
    }
    if (order.status === 'cancelled') {
      throw new BadRequestError('Cannot process payment for a cancelled order');
    }
    if (order.paymentStatus === 'paid') {
      throw new BadRequestError('Order is already paid');
    }

    const suffix = crypto.randomBytes(4).toString('hex').toUpperCase();

    if (input.simulateOutcome === 'fail') {
      const transactionId = `TXN-FAIL-${suffix}`;
      const updated = await this.orders.updatePaymentDetails(order.id, {
        paymentStatus: 'failed',
        paymentMethod: input.method,
        transactionId,
      });
      return {
        success: false,
        transactionId,
        paymentStatus: 'failed' as const,
        message: 'Mock payment declined by simulated gateway',
        order: updated,
      };
    }

    if (input.method === 'cod') {
      const transactionId = `COD-${suffix}`;
      const updated = await this.orders.updatePaymentDetails(order.id, {
        paymentStatus: 'pending',
        paymentMethod: 'cod',
        transactionId,
        status: 'confirmed',
        note: 'Order confirmed with Cash on Delivery',
      });
      return {
        success: true,
        transactionId,
        paymentStatus: 'pending' as const,
        message: 'Order confirmed with Cash on Delivery',
        order: updated,
      };
    }

    const transactionId = `TXN-${input.method.toUpperCase()}-${suffix}`;
    const updated = await this.orders.updatePaymentDetails(order.id, {
      paymentStatus: 'paid',
      paymentMethod: input.method,
      transactionId,
      paidAt: new Date(),
      status: 'confirmed',
      note: `Payment completed via ${input.method.toUpperCase()} (${transactionId})`,
    });

    return {
      success: true,
      transactionId,
      paymentStatus: 'paid' as const,
      message: 'Mock payment processed successfully',
      order: updated,
    };
  }
}
