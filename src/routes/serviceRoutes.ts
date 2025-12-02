import { FastifyPluginAsync } from 'fastify'
import {
  createService,
  getAllServices,
  getServiceById,
  updateService,
  deleteService,
} from '../controllers/serviceController'

const serviceRoutes: FastifyPluginAsync = async (
  fastify,
  opts
): Promise<void> => {
  // Rotas para a entidade Service (Catálogo de Serviços)
  fastify.post('/', { onRequest: [fastify.authenticate], handler: createService })
  fastify.get('/', { onRequest: [fastify.authenticate], handler: getAllServices })
  fastify.get('/:id', { onRequest: [fastify.authenticate], handler: getServiceById })
  fastify.put('/:id', { onRequest: [fastify.authenticate], handler: updateService })
  fastify.delete('/:id', { onRequest: [fastify.authenticate], handler: deleteService })

  // Rotas adicionais podem ser adicionadas aqui, como ativar/desativar serviço
}

export default serviceRoutes