import mongoose from 'mongoose';
import dotenv from 'dotenv';
import logger from '../utils/logger';

dotenv.config();

export async function connectDB() {
    try {
        // כאן אנחנו משתמשים בכתובת שתשימי ב-.env
          await mongoose.connect(process.env.MONGO_URI!);
        logger.info('✅ Successfully connected to MongoDB Atlas!');
    } catch (error) {
        logger.error({ err: error }, '❌ Error connecting to MongoDB');
        process.exit(1);
    }
}