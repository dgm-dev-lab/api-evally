import { FastifyPluginAsync } from 'fastify'
import {
  getBusinessById,
  updateBusiness,
  createBusiness, // Pode ser usado para signup de um novo tenant
  deleteBusiness,
  getAllBusinesses, // Geralmente para admin ou uso interno
} from '../controllers/businessController'

const businessRoutes: FastifyPluginAsync = async (
  fastify,
  opts
): Promise<void> => {
  // Rotas para a entidade Business
  // Note: Algumas rotas de business podem ser mais restritas (ex: apenas admin)

  const createBusinessSchema = {
    body: {
      type: 'object',
      required: ['name', 'slug'],
      properties: {
        name: { type: 'string', minLength: 2 },
        slug: { type: 'string', minLength: 3, pattern: '^[a-z0-9-]+$' },
        phone: { type: 'string' },
      },
    },
  }

  fastify.post('/', {
    schema: createBusinessSchema,
    handler: createBusiness,
  })

  // Rota para todos os usuários autenticados
  fastify.get('/', {
    onRequest: [fastify.authenticate],
    handler: getAllBusinesses,
  })

  // Rota que exige role de 'admin' ou 'owner'
  fastify.put('/:id', {
    onRequest: [fastify.authenticate, fastify.verifyRoles(['owner', 'admin'])],
    handler: updateBusiness,
  })

  // Rota que exige a role mais alta: 'owner'
  fastify.delete('/:id', {
    onRequest: [fastify.authenticate, fastify.verifyRoles(['owner'])],
    handler: deleteBusiness,
  }) // Cuidado com DELETE CASCADE!

  // Exemplo de rota para configurações da própria empresa do usuário logado
  fastify.get('/me', { onRequest: [fastify.authenticate], handler: getBusinessById })
  fastify.put('/me', { onRequest: [fastify.authenticate], handler: updateBusiness })
}

export default businessRoutes