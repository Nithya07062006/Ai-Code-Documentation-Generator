import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Connect to MongoDB Atlas
 */
export const connectDB = async (): Promise<void> => {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri || mongoUri.includes('<username>')) {
    throw new Error('MONGODB_URI is missing or still contains placeholder credentials.');
  }

  const conn = await mongoose.connect(mongoUri);
  console.log(`✅ [MongoDB Connected]: ${conn.connection.host}`);
};
