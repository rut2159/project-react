// server/src/routes/authRoutes.ts
import { FastifyInstance } from 'fastify';
import * as userController from '../controllers/userController';
import { authenticateJWT } from '../middlewares/authMiddleware';
import logger from '../utils/logger';

export async function authRoutes(server: FastifyInstance) {
  // Debug middleware for auth routes
  server.addHook('preHandler', async (request, reply) => {
    if (request.url.includes('/login') || request.url.includes('/register') || request.url.includes('/me')) {
      logger.debug({ method: request.method, url: request.url, headers: request.headers, body: request.body }, 'authRoutes incoming');
    }
  });

  server.post('/login', userController.login);
  server.post('/register', userController.register);
  server.get('/me', { preHandler: [authenticateJWT] }, userController.getMe);
}