import { FastifyPluginAsync, FastifyRequest, FastifyReply } from 'fastify'
import userRoutes from './userRoutes'
import productRoutes from './productRoutes'
import businessRoutes from './businessRoutes'
import clientRoutes from './clientRoutes'
import serviceRoutes from './serviceRoutes'
import appointmentRoutes from './appointmentRoutes'
import transactionRoutes from './transactionRoutes'
import tagRoutes from './tagRoutes'
import campaignRoutes from './campaignRoutes'

const routes: FastifyPluginAsync = async (fastify, opts): Promise<void> => {
  // Rota Raiz
  fastify.get('/', {
    handler: async (request: FastifyRequest, reply: FastifyReply) => {
      return { message: 'API is running successfully!' }
    },
  })

  // Agrupando rotas por prefixo para melhor organização
  // Ex: /auth/register, /auth/login, /auth/users
  fastify.register(userRoutes, { prefix: '/auth' })

  // Ex: /products, /products/:id
  fastify.register(productRoutes, { prefix: '/products' })

  // Novas rotas baseadas no esquema do banco de dados
  // Ex: /businesses, /businesses/:id
  fastify.register(businessRoutes, { prefix: '/businesses' })

  // Ex: /clients, /clients/:id
  fastify.register(clientRoutes, { prefix: '/clients' })

  // Ex: /services, /services/:id
  fastify.register(serviceRoutes, { prefix: '/services' })

  // Ex: /appointments, /appointments/:id
  fastify.register(appointmentRoutes, { prefix: '/appointments' })

  // Ex: /transactions, /transactions/:id
  fastify.register(transactionRoutes, { prefix: '/transactions' })

  fastify.register(tagRoutes, { prefix: '/tags' })
  fastify.register(campaignRoutes, { prefix: '/campaigns' })
}

export default routes