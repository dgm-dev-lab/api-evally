import { FastifyPluginAsync } from 'fastify'
import {
  createCampaign,
  getAllCampaigns,
  getCampaignById,
  updateCampaign,
  deleteCampaign,
} from '../controllers/campaignController'

const campaignRoutes: FastifyPluginAsync = async (
  fastify,
  opts
): Promise<void> => {
  // Rotas para a entidade Campaign (Marketing)
  fastify.post('/', { onRequest: [fastify.authenticate], handler: createCampaign })
  fastify.get('/', { onRequest: [fastify.authenticate], handler: getAllCampaigns })
  fastify.get('/:id', { onRequest: [fastify.authenticate], handler: getCampaignById })
  fastify.put('/:id', { onRequest: [fastify.authenticate], handler: updateCampaign })
  fastify.delete('/:id', { onRequest: [fastify.authenticate], handler: deleteCampaign })

  // Rotas adicionais podem ser adicionadas aqui, como enviar campanha, ver logs, etc.
}

export default campaignRoutes