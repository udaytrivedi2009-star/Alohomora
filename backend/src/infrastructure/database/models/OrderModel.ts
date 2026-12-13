import { Schema, model } from 'mongoose';

const orderItemSchema = new Schema(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    vendorId: { type: Schema.Types.ObjectId, ref: 'User', required: true }, // enables multi-vendor split
    name: { type: String, required: true },                                  // snapshot
    priceAtPurchase: { type: Number, required: true, min: 0 },               // snapshot
    quantity: { type: Number, required: true, min: 1, validate: { validator: Number.isInteger, message: 'Quantity must be an integer' } },
    itemStatus: { type: String, enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'], default: 'pending' },
  },
  { _id: false }
);

const addressSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    line1: { type: String, required: true, trim: true },
    line2: { type: String, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    postalCode: { type: String, required: true, trim: true },
    country: { type: String, required: true, trim: true, default: 'India' },
  },
  { _id: false }
);

const statusHistorySchema = new Schema(
  {
    status: { type: String, enum: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'], required: true },
    note: { type: String, trim: true },
    updatedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const orderSchema = new Schema(
  {
    customerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    items: { type: [orderItemSchema], required: true, validate: [(v: unknown[]) => v.length > 0, 'Order needs at least one item'] },
    shippingAddress: { type: addressSchema, required: true },
    totalAmount: { type: Number, required: true, min: 0 },
    paymentStatus: { type: String, enum: ['pending', 'paid', 'failed', 'refunded'], default: 'pending' },
    paymentMethod: { type: String, enum: ['card', 'upi', 'cod'], default: 'card' },
    transactionId: { type: String, trim: true },
    paidAt: { type: Date },
    status: { type: String, enum: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'], default: 'pending' },
    statusHistory: { type: [statusHistorySchema], default: () => [{ status: 'pending', note: 'Order placed', updatedAt: new Date() }] },
  },
  { timestamps: true }
);

orderSchema.index({ customerId: 1, createdAt: -1 });        // customer order history
orderSchema.index({ 'items.vendorId': 1, createdAt: -1 });  // vendor orders
orderSchema.index({ status: 1 });                           // admin filters

export const OrderModel = model('Order', orderSchema);
