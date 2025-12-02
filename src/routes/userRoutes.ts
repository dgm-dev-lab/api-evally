import { FastifyPluginAsync } from 'fastify'
import {
  createUser,
  loginUser,
  createOwnerAndBusiness,
  getAllUsers,
} from '../controllers/userController'

const userRoutes: FastifyPluginAsync = async (fastify, opts): Promise<void> => {
  // Rota para adicionar um usuário a um negócio existente
  fastify.post('/register', { handler: createUser })

  // Rota para criar um novo negócio e seu primeiro usuário (dono)
  fastify.post('/register-owner', { handler: createOwnerAndBusiness })

  // POST /login
  fastify.post('/login', { handler: loginUser })

  // GET /users
  fastify.get('/users', {
    onRequest: [fastify.authenticate],
    handler: getAllUsers,
  })
}

export default userRoutes