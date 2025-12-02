import { FastifyPluginAsync } from 'fastify'
import fp from 'fastify-plugin'
import cors from '@fastify/cors'

const corsPlugin: FastifyPluginAsync = async (fastify) => {
  await fastify.register(cors, {
    origin: (origin, cb) => {
      // A variável de ambiente é a melhor prática para produção.
      const allowedOrigin = process.env.FRONTEND_URL || 'http://localhost:5173';
      // Em desenvolvimento, `origin` pode ser undefined para requisições da mesma máquina.
      // Permitimos a origem configurada ou a falta de origem.
      if (!origin || origin === allowedOrigin) {
        cb(null, true)
        return
      }
      cb(new Error("Not allowed by CORS"), false)
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
}

export default fp(corsPlugin, {
  name: 'cors-plugin'
})