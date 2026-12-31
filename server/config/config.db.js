import mongoose from 'mongoose';
import { ENV } from './config.env.js';

export async function connectDB() {
  mongoose.set('strictQuery', true);
  await mongoose.connect(ENV.MONGODB_URI, {
    serverSelectionTimeoutMS: 10000,
  });
  console.log(`[db] Connected to MongoDB: ${mongoose.connection.name}`);
}
