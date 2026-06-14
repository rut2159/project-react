import { FastifyInstance } from 'fastify';
import * as userController from '../controllers/userController';
import { authenticateJWT, authorizeRoles } from '../middlewares/authMiddleware';

export async function userRoutes(server: FastifyInstance) {
  server.get('/', { preHandler: [authenticateJWT] }, userController.getUsers);
  server.put('/profile', { preHandler: [authenticateJWT] }, userController.updateProfile);
  server.put('/:id/role', { preHandler: [authenticateJWT, authorizeRoles('manager')] }, userController.updateUserRole);
}