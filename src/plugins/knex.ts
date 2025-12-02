import { FastifyPluginAsync } from 'fastify'
import fp from 'fastify-plugin'
import knex, { Knex } from 'knex'

// Estendendo a interface do Fastify para incluir a propriedade 'knex'
declare module 'fastify' {
  interface FastifyInstance {
    knex: Knex
  }
}

const knexPlugin: FastifyPluginAsync = async (fastify, options) => {
  try {
    const knexConfig: Knex.Config = {
      client: 'pg', // 'pg' é o cliente para PostgreSQL
      connection: {
        host: 'localhost',
        port: 5432, // Porta padrão do PostgreSQL
        user: 'postgres',
        password: 'senha123',
        database: 'postgres',
      },
      pool: { min: 2, max: 10 },
    }

    const knexInstance = knex(knexConfig)

    // Testa a conexão
    await knexInstance.raw('SELECT 1')

    fastify.decorate('knex', knexInstance)
    fastify.log.info('Conexão com o PostgreSQL estabelecida com sucesso.')
  } catch (error) {
    fastify.log.error({ err: error }, 'Erro ao conectar com o PostgreSQL')
    process.exit(1)
  }
}

export default fp(knexPlugin)