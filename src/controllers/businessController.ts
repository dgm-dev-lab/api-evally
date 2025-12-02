import { FastifyRequest, FastifyReply } from 'fastify'

// Interface para tipagem do corpo da requisição
interface CreateBusinessBody {
  name: string
  slug: string
  phone?: string
}

export async function getBusinessById(request: FastifyRequest, reply: FastifyReply) { /* ... */ }
export async function updateBusiness(request: FastifyRequest, reply: FastifyReply) { /* ... */ }

export async function createBusiness(
  request: FastifyRequest<{ Body: CreateBusinessBody }>,
  reply: FastifyReply
) {
  const { name, slug, phone } = request.body
  const { knex } = request.server

  try {
    const [newBusiness] = await knex('businesses')
      .insert({
        name,
        slug,
        phone,
      })
      .returning('*') // Retorna o objeto recém-criado

    return reply.status(201).send(newBusiness)
  } catch (error: any) {
    request.log.error({ err: error }, 'Erro ao criar business')
    // Verifica erro de violação de chave única (ex: slug duplicado)
    if (error.code === '23505') {
      return reply.status(409).send({ message: 'O slug informado já está em uso.' })
    }
    return reply.status(500).send({ message: 'Erro interno ao criar a empresa.' })
  }
}

export async function deleteBusiness(request: FastifyRequest, reply: FastifyReply) { /* ... */ }
export async function getAllBusinesses(request: FastifyRequest, reply: FastifyReply) { /* ... */ }

// Adicione outras funções de controller conforme necessário para a entidade Business