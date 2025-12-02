import { FastifyRequest, FastifyReply } from 'fastify'

export async function createTransaction(request: FastifyRequest, reply: FastifyReply) { /* ... */ }
export async function getAllTransactions(request: FastifyRequest, reply: FastifyReply) { /* ... */ }
export async function getTransactionById(request: FastifyRequest, reply: FastifyReply) { /* ... */ }
export async function updateTransaction(request: FastifyRequest, reply: FastifyReply) { /* ... */ }
export async function deleteTransaction(request: FastifyRequest, reply: FastifyReply) { /* ... */ }

// Adicione outras funções de controller conforme necessário para a entidade Transaction