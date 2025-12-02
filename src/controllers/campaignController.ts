import { FastifyRequest, FastifyReply } from 'fastify'

export async function createCampaign(request: FastifyRequest, reply: FastifyReply) { /* ... */ }
export async function getAllCampaigns(request: FastifyRequest, reply: FastifyReply) { /* ... */ }
export async function getCampaignById(request: FastifyRequest, reply: FastifyReply) { /* ... */ }
export async function updateCampaign(request: FastifyRequest, reply: FastifyReply) { /* ... */ }
export async function deleteCampaign(request: FastifyRequest, reply: FastifyReply) { /* ... */ }

// Adicione outras funções de controller conforme necessário para a entidade Campaign