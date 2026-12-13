
import mongoose, { Schema } from 'mongoose';

const paymentSchema = new Schema(
  {
    orderId: {
      type: String,
      required: true
    },
    userId: {
      type: String,
      required: true
    },
    amount: {
      type: Number,
      required: true,
      min: 0
    },
    transactionId: {
      type: String,
      required: true,
      unique: true
    },
    currency: {
      type: String,
      default: 'INR'
    },
    status: {
      type: String,
      enum: ['success', 'failed'],
      required: true
    },
    paymentMethod: {
      type: String,
      default: 'mock'
    }
  },
  { timestamps: true }
);

export const PaymentModel = mongoose.model(
  'Payment',
  paymentSchema
);
