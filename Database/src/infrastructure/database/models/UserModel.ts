import { Schema, model } from 'mongoose';


export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


const userSchema = new Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true, minlength: 2, maxlength: 60 },
    email: {
      type: String, required: [true, 'Email is required'], unique: true, lowercase: true, trim: true,
      match: [EMAIL_REGEX, 'Invalid email format'],
    },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['admin', 'vendor', 'customer'], default: 'customer', required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Indexes: email unique (declared above). Role index helps admin user lists.
userSchema.index({ role: 1 });


export const UserModel = model('User', userSchema);
