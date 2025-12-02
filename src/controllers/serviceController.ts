import { FastifyRequest, FastifyReply } from 'fastify'

export async function createService(request: FastifyRequest, reply: FastifyReply) { /* ... */ }
export async function getAllServices(request: FastifyRequest, reply: FastifyReply) { /* ... */ }
export async function getServiceById(request: FastifyRequest, reply: FastifyReply) { /* ... */ }
export async function updateService(request: FastifyRequest, reply: FastifyReply) { /* ... */ }
export async function deleteService(request: FastifyRequest, reply: FastifyReply) { /* ... */ }

// Adicione outras funções de controller conforme necessário para a entidade Service