import fastify from 'fastify';
import cors from '@fastify/cors';
import { taskRoutes } from './routes/taskRouter';
import { userRoutes } from './routes/userRouter';
import { authRoutes } from './routes/authRoutes';
import { adminRoutes } from './routes/adminRoutes';
import logger from './utils/logger';

export function buildApp() {
  const server = fastify({ logger: false });

  server.register(cors, {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  });

  server.addHook('preHandler', async (request, reply) => {
    logger.debug({ method: request.method, url: request.url }, 'Incoming request');
  });

  server.register(authRoutes, { prefix: '/api/auth' });
  server.register(taskRoutes, { prefix: '/api/tasks' });
  server.register(userRoutes, { prefix: '/api/users' });
  server.register(adminRoutes, { prefix: '/api/admin' });

  return server;
}

export default buildApp();
