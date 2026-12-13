import { Schema, model } from 'mongoose';

const vendorProfileSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    storeName: { type: String, required: [true, 'Store name is required'], unique: true, trim: true, minlength: 2, maxlength: 80 },
    description: { type: String, trim: true, maxlength: 1000 },
    logoUrl: { type: String, trim: true, match: [/^https?:\/\//, 'logoUrl must be an http(s) URL'] },
    phone: { type: String, trim: true, match: [/^[0-9+\-\s()]{7,20}$/, 'Invalid phone number'] },
    address: { type: String, trim: true, maxlength: 300 },
    status: { type: String, enum: ['pending', 'approved', 'suspended'], default: 'pending', required: true },
  },
  { timestamps: true }
);
// Admin approval queue
vendorProfileSchema.index({ status: 1 });

export const VendorProfileModel = model('VendorProfile', vendorProfileSchema);
