import { FastifyPluginAsync } from 'fastify'
import {
  createClient,
  getAllClients,
  getClientById,
  updateClient,
  deleteClient,
} from '../controllers/clientController'

const clientRoutes: FastifyPluginAsync = async (
  fastify,
  opts
): Promise<void> => {
  // Rotas para a entidade Client (CRM)
  fastify.post('/', { onRequest: [fastify.authenticate], handler: createClient })
  fastify.get('/', { onRequest: [fastify.authenticate], handler: getAllClients })
  fastify.get('/:id', { onRequest: [fastify.authenticate], handler: getClientById })
  fastify.put('/:id', { onRequest: [fastify.authenticate], handler: updateClient })
  fastify.delete('/:id', { onRequest: [fastify.authenticate], handler: deleteClient })

  // Rotas adicionais podem ser adicionadas aqui, como buscar clientes por tags, etc.
}

export default clientRoutes