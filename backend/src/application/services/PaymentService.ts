
import { randomUUID } from 'crypto';
import { PaymentModel } from '../../infrastructure/models/PaymentModel';

export class PaymentService {
  async processPayment(
    orderId: string,
    userId: string,
    amount: number,
    simulateFailure: boolean = false
  ) {
    const transactionId = `MOCK_${randomUUID()}`;

    const payment = await PaymentModel.create({
      orderId,
      userId,
      amount,
      transactionId,
      currency: 'INR',
      status: simulateFailure ? 'failed' : 'success',
      paymentMethod: 'mock'
    });

    return payment;
  }
}
