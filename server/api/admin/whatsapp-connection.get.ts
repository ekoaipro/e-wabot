import { inspectWhatsAppConnection } from '../../services/whatsapp-connection'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  setResponseHeader(event, 'Cache-Control', 'no-store')
  return inspectWhatsAppConnection(useRuntimeConfig(event))
})
