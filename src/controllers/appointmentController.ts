import { FastifyRequest, FastifyReply } from 'fastify'

export async function createAppointment(request: FastifyRequest, reply: FastifyReply) { /* ... */ }
export async function getAllAppointments(request: FastifyRequest, reply: FastifyReply) { /* ... */ }
export async function getAppointmentById(request: FastifyRequest, reply: FastifyReply) { /* ... */ }
export async function updateAppointment(request: FastifyRequest, reply: FastifyReply) { /* ... */ }
export async function deleteAppointment(request: FastifyRequest, reply: FastifyReply) { /* ... */ }

// Adicione outras funções de controller conforme necessário para a entidade Appointment