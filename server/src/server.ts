import { connectDB } from './db/connect';
import buildApp from './app';
import logger from './utils/logger';

const server = buildApp;

const start = async () => {
  try {
    await connectDB();
    await server.listen({ port: 3000 });
    logger.info('🚀 Server is running on http://localhost:3000');
  } catch (err) {
    logger.error({ err }, 'Server failed to start');
    process.exit(1);
  }
};

start();