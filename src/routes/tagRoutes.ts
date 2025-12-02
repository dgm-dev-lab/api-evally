import { FastifyPluginAsync } from 'fastify'
import {
  createTag,
  getAllTags,
  getTagById,
  updateTag,
  deleteTag,
} from '../controllers/tagController'

const tagRoutes: FastifyPluginAsync = async (
  fastify,
  opts
): Promise<void> => {
  // Rotas para a entidade Tag
  fastify.post('/', { onRequest: [fastify.authenticate], handler: createTag })
  fastify.get('/', { onRequest: [fastify.authenticate], handler: getAllTags })
  fastify.get('/:id', { onRequest: [fastify.authenticate], handler: getTagById })
  fastify.put('/:id', { onRequest: [fastify.authenticate], handler: updateTag })
  fastify.delete('/:id', { onRequest: [fastify.authenticate], handler: deleteTag })

  // Rotas adicionais podem ser adicionadas aqui, como associar/desassociar tags a clientes
}

export default tagRoutes