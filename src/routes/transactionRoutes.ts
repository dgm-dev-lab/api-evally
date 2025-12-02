import { FastifyPluginAsync } from 'fastify'
import {
  createTransaction,
  getAllTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
} from '../controllers/transactionController'

const transactionRoutes: FastifyPluginAsync = async (
  fastify,
  opts
): Promise<void> => {
  // Rotas para a entidade Transaction (Financeiro)
  fastify.post('/', { onRequest: [fastify.authenticate], handler: createTransaction })
  fastify.get('/', { onRequest: [fastify.authenticate], handler: getAllTransactions })
  fastify.get('/:id', { onRequest: [fastify.authenticate], handler: getTransactionById })
  fastify.put('/:id', { onRequest: [fastify.authenticate], handler: updateTransaction })
  fastify.delete('/:id', { onRequest: [fastify.authenticate], handler: deleteTransaction })

  // Rotas adicionais podem ser adicionadas aqui, como buscar transações por tipo, data, etc.
}

export default transactionRoutes