import { FastifyPluginAsync } from 'fastify'
import {
  createProduct,
  getAllProducts,
} from '../controllers/productController'

const productRoutes: FastifyPluginAsync = async (
  fastify,
  opts
): Promise<void> => {
  // POST /products (requer autenticação)
  fastify.post('/products', {
    onRequest: [fastify.authenticate],
    handler: createProduct,
  })

  // GET /products
  fastify.get('/products', {
    onRequest: [fastify.authenticate],
    handler: getAllProducts,
  })
}

export default productRoutes