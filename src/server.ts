import Fastify from 'fastify'
import { join } from 'node:path'
import autoload from '@fastify/autoload'
import { FastifyPluginAsync, FastifyServerOptions } from 'fastify'

export interface AppOptions extends FastifyServerOptions {}

// Opções do servidor
export const options: AppOptions = {}

// Plugin principal (autoload de plugins e rotas)
export const app: FastifyPluginAsync<AppOptions> = async (fastify, opts) => {
  // Carrega plugins
  fastify.register(autoload, {
    dir: join(__dirname, 'plugins'),
    options: opts,
  })

  // Carrega rotas
  fastify.register(autoload, {
    dir: join(__dirname, 'routes'),
    options: opts,
  })
}

// ===== INÍCIO DO SERVIDOR AQUI =====

const server = Fastify(options)

server.register(app)

server.listen({ port: 3000, host: '0.0.0.0' }, () => {
  console.log('API rodando na porta 3000')
})
