import { FastifyPluginAsync, FastifyRequest, FastifyReply } from 'fastify'
import fp from 'fastify-plugin'
import * as jwt from '@fastify/jwt'

// Estendendo o módulo @fastify/jwt para definir o tipo do nosso payload
declare module '@fastify/jwt' {
  interface FastifyJWT {
    // Adicione 'name' ao payload do token
    payload: { id: string; name: string; business_id: string; role: 'owner' | 'admin' | 'employee' }
    user: {
      id: string
      business_id: string
      role: 'owner' | 'admin' | 'employee'
      name: string // Adicione 'name' ao objeto user que é acessado via request.user
    }
  }
}

const authPlugin: FastifyPluginAsync = async (fastify) => {
  // 1. Registrar o plugin JWT
  // A 'secret' DEVE ser movida para uma variável de ambiente em produção!
  fastify.register(jwt.default, {
    secret: process.env.JWT_SECRET || 'supersecret-change-in-production', // RNF-01: Usar variável de ambiente
    sign: {
      expiresIn: '7d', // Token expira em 7 dias
    },
  })

  // 2. Criar o decorador de autenticação
  fastify.decorate(
    'authenticate',
    async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        await request.jwtVerify()
      } catch (err) {
        // RF-03: Mensagem de erro amigável e status code padronizado
        reply.status(401).send({ message: 'Acesso não autorizado.' })
      }
    }
  )

  // 3. Criar a função geradora de hooks para verificação de roles
  fastify.decorate(
    'verifyRoles',
    (allowedRoles: Array<jwt.FastifyJWT['user']['role']>) =>
      async (request: FastifyRequest, reply: FastifyReply) => {
        // O request.user é populado pelo hook jwtVerify
        const userRole = request.user.role

        if (!allowedRoles.includes(userRole)) {
          return reply
            .status(403)
            .send({ message: 'Você não tem permissão para acessar este recurso.' })
        }
      }
  )
}

export default fp(authPlugin)

// Adicionando a tipagem para os novos decoradores
declare module 'fastify' {
  interface FastifyInstance {
    verifyRoles: (allowedRoles: Array<jwt.FastifyJWT['user']['role']>) => (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
    authenticate: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
}