import { FastifyRequest, FastifyReply } from 'fastify'

export async function createTag(request: FastifyRequest, reply: FastifyReply) { /* ... */ }
export async function getAllTags(request: FastifyRequest, reply: FastifyReply) { /* ... */ }
export async function getTagById(request: FastifyRequest, reply: FastifyReply) { /* ... */ }
export async function updateTag(request: FastifyRequest, reply: FastifyReply) { /* ... */ }
export async function deleteTag(request: FastifyRequest, reply: FastifyReply) { /* ... */ }

// Adicione outras funções de controller conforme necessário para a entidade Tag