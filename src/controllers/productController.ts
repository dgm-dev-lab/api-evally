import { FastifyRequest, FastifyReply } from 'fastify'
import type { CreateProductType } from '../types/schemas'

/**
 * Cria um novo produto (POST /products)
 */
export async function createProduct(
  request: FastifyRequest<{ Body: CreateProductType }>,
  reply: FastifyReply
) {
  const { name, price, description } = request.body

  try {
    if (!request.server.knex) {
      request.log.error('Knex não está disponível no server')
      return reply.internalServerError('Erro de configuração do banco de dados.')
    }

    const [insertId] = await request.server.knex('products').insert({
      name,
      price,
      description,
    })

    reply.code(201)
    return { id: insertId, name, price, description }
  } catch (error: any) {
    request.log.error(error)
    return reply.internalServerError('Erro ao criar produto.')
  }
}

/**
 * Lista todos os produtos (GET /products)
 */
export async function getAllProducts(
  request: FastifyRequest,
  reply: FastifyReply
) {
  try {
    if (!request.server.knex) {
      request.log.error('Knex não está disponível no server')
      return reply.internalServerError('Erro de configuração do banco de dados.')
    }

    const products = await request.server
      .knex('products')
      .select('id', 'name', 'price', 'description', 'created_at')

    return products
  } catch (error) {
    request.log.error(error)
    return reply.internalServerError('Erro ao buscar produtos.')
  }
}