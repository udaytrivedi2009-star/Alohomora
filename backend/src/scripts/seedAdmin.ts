import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import { env } from '../config/env';
import { connectDB } from '../config/db';
import { UserModel } from '../infrastructure/models/UserModel';

const seedAdmin = async (): Promise<void> => {
  const adminEmail = process.env.ADMIN_EMAIL || env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD || env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    console.error('Error: ADMIN_EMAIL and ADMIN_PASSWORD must be defined in .env to seed admin user');
    process.exit(1);
  }

  if (adminPassword.length < 8) {
    console.error('Error: ADMIN_PASSWORD must be at least 8 characters long');
    process.exit(1);
  }

  try {
    await connectDB(env.MONGO_URI);

    const normalizedEmail = adminEmail.toLowerCase().trim();
    const passwordHash = await bcrypt.hash(adminPassword, 10);

    const existingUser = await UserModel.findOne({ email: normalizedEmail });

    if (existingUser) {
      existingUser.role = 'admin';
      existingUser.passwordHash = passwordHash;
      await existingUser.save();
      console.log(`Admin user with email ${normalizedEmail} successfully updated.`);
    } else {
      await UserModel.create({
        name: 'Super Admin',
        email: normalizedEmail,
        passwordHash,
        role: 'admin',
      });
      console.log(`Admin user with email ${normalizedEmail} successfully created.`);
    }

    await mongoose.disconnect();
    console.log('Database disconnected.');
    process.exit(0);
  } catch (error) {
    console.error('Failed to seed admin user:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
};

seedAdmin();

