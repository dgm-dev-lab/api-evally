import { FastifyRequest, FastifyReply } from 'fastify'
import bcrypt from 'bcryptjs'
import type { CreateUserType, LoginType, CreateOwnerType } from '../types/schemas'

import { Knex } from 'knex'

declare module 'fastify' {
  interface FastifyInstance {
    knex: Knex
  }
}

/**
 * Cria um novo usuário para um negócio EXISTENTE (POST /register)
 */
export async function createUser(
  request: FastifyRequest<{ Body: CreateUserType }>,
  reply: FastifyReply
) {
  const { name, email, password, business_id } = request.body

  // VALIDAÇÃO: Garante que o business_id foi enviado na requisição.
  if (!business_id) {
    return reply.badRequest('O campo business_id é obrigatório.')
  }

  try {
    // VERIFICAÇÃO: Use request.server.knex em vez de request.server.mysql
    if (!request.server.knex) {
      request.log.error('Knex não está disponível no server')
      return reply.internalServerError('Erro de configuração do banco de dados.')
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    // Use Knex para inserir - sintaxe diferente do mysql2
    const [insertId] = await request.server.knex('users').insert({
      name,
      email,
      password_hash: hashedPassword,
      business_id: business_id // Adicionando o business_id
    })

    reply.code(201)
    return { id: insertId, name, email }

  } catch (error: any) {
    request.log.error(error)
    
    if (error.code === 'ER_DUP_ENTRY') {
      return reply.conflict('E-mail já cadastrado.')
    }
    return reply.internalServerError('Erro ao criar usuário.')
  }
}

/**
 * Cria um novo NEGÓCIO e seu primeiro usuário (dono) (POST /register-owner)
 */
export async function createOwnerAndBusiness(
  request: FastifyRequest<{ Body: CreateOwnerType }>,
  reply: FastifyReply
) {
  const { name, email, password, business_name } = request.body

  if (!business_name) {
    return reply.badRequest('O campo business_name é obrigatório.')
  }

  const knex = request.server.knex
  if (!knex) {
    request.log.error('Knex não está disponível no server')
    return reply.internalServerError('Erro de configuração do banco de dados.')
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10)

    // Usamos uma transação para garantir a integridade dos dados.
    // Se a criação do usuário falhar, a criação do negócio é desfeita (rollback).
    const result = await knex.transaction(async (trx) => {
      // Gera um slug a partir do nome do negócio
      const slug = business_name
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '') // Remove caracteres especiais, exceto espaços e hífens
        .replace(/\s+/g, '-') // Substitui espaços por hífens
        .replace(/-+/g, '-') // Remove hífens duplicados

      // 1. Cria o negócio e retorna seu ID
      const [newBusiness] = await trx('businesses')
        .insert({
          name: business_name,
          slug: slug, // Adiciona o slug gerado
        })
        .returning('id')

      const business_id = newBusiness.id

      // 2. Cria o usuário, associando-o ao novo negócio e definindo a role como 'owner'
      const [newUser] = await trx('users').insert({
        name,
        email,
        password_hash: hashedPassword,
        business_id: business_id,
        role: 'owner', // Define o primeiro usuário como dono
      }).returning(['id', 'email', 'name'])

      return { user: newUser, business_id }
    })

    reply.code(201)
    return { user: result.user, business_id: result.business_id }

  } catch (error: any) {
    request.log.error(error, 'Erro ao criar dono e negócio')
    if (error.code === '23505') { // Código de violação de unicidade do PostgreSQL
      if (error.detail.includes('users_email_unique')) {
        return reply.conflict('Este e-mail já está em uso.')
      }
      if (error.detail.includes('businesses_slug_unique')) {
        return reply.conflict('Este nome de negócio já está em uso. Tente outro.')
      }
    }
    return reply.internalServerError('Erro ao criar o negócio e o usuário.')
  }
}
/**
 * Realiza o login (POST /login)
 */
export async function loginUser(
  request: FastifyRequest<{ Body: LoginType }>, 
  reply: FastifyReply
) {
  const { email, password } = request.body

  // VALIDAÇÃO: Garante que email e senha foram enviados na requisição.
  if (!email || !password) {
    return reply.badRequest('Os campos email e senha são obrigatórios.')
  }

  try {
    // VERIFICAÇÃO: Use request.server.knex
    if (!request.server.knex) {
      request.log.error('Knex não está disponível no server')
      return reply.internalServerError('Erro de configuração do banco de dados.')
    }

    // Use Knex para buscar usuário
    const user = await request.server.knex('users')
      .select('id', 'name', 'password_hash', 'business_id', 'role') // CORREÇÃO: Selecionando 'password_hash'
      .where('email', email)
      .first()

    if (!user) {
      return reply.unauthorized('Credenciais inválidas.')
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password_hash)

    if (!isPasswordCorrect) {
      return reply.unauthorized('Credenciais inválidas.')
    }

    // Se você tiver JWT configurado
    if (!request.server.jwt) {
      request.log.error('JWT não está disponível no server')
      return reply.internalServerError('Erro de configuração do JWT.')
    }

    // 2. Incluir os campos no payload do token para corresponder à tipagem
    const token = request.server.jwt.sign({
      id: user.id,
      name: user.name,
      business_id: user.business_id,
      role: user.role,
    })
    
    return { token }

  } catch (error) {
    request.log.error(error)
    return reply.internalServerError('Erro ao realizar login.')
  }
}

/**
 * Lista todos os usuários (GET /users)
 */
export async function getAllUsers(
  request: FastifyRequest, 
  reply: FastifyReply
) {
  try {
    // VERIFICAÇÃO: Use request.server.knex
    if (!request.server.knex) {
      request.log.error('Knex não está disponível no server')
      return reply.internalServerError('Erro de configuração do banco de dados.')
    }

    // Use Knex para buscar usuários
    const users = await request.server.knex('users')
      .select('id', 'name', 'email', 'created_at')
    
    return users
  } catch (error) {
    request.log.error(error)
    return reply.internalServerError('Erro ao buscar usuários.')
  }
}