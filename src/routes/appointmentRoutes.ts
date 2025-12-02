import { FastifyPluginAsync } from 'fastify'
import {
  createAppointment,
  getAllAppointments,
  getAppointmentById,
  updateAppointment,
  deleteAppointment,
} from '../controllers/appointmentController'

const appointmentRoutes: FastifyPluginAsync = async (
  fastify,
  opts
): Promise<void> => {
  // Rotas para a entidade Appointment (Agenda)
  fastify.post('/', { onRequest: [fastify.authenticate], handler: createAppointment })
  fastify.get('/', { onRequest: [fastify.authenticate], handler: getAllAppointments })
  fastify.get('/:id', { onRequest: [fastify.authenticate], handler: getAppointmentById })
  fastify.put('/:id', { onRequest: [fastify.authenticate], handler: updateAppointment })
  fastify.delete('/:id', { onRequest: [fastify.authenticate], handler: deleteAppointment })

  // Rotas adicionais podem ser adicionadas aqui, como buscar agendamentos por data, status, etc.
}

export default appointmentRoutes