import { FastifyRequest, FastifyReply } from 'fastify'

export async function createClient(request: FastifyRequest, reply: FastifyReply) { /* ... */ }
export async function getAllClients(request: FastifyRequest, reply: FastifyReply) { /* ... */ }
export async function getClientById(request: FastifyRequest, reply: FastifyReply) { /* ... */ }
export async function updateClient(request: FastifyRequest, reply: FastifyReply) { /* ... */ }
export async function deleteClient(request: FastifyRequest, reply: FastifyReply) { /* ... */ }

// Adicione outras funções de controller conforme necessário para a entidade Client