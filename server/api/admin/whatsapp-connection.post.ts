import { subscribeWhatsAppAccount } from '../../services/whatsapp-connection'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const origin = getHeader(event, 'origin')
  if (!origin || origin !== getRequestURL(event).origin) {
    throw createError({ statusCode: 403, statusMessage: 'Invalid origin' })
  }
  const body = await readBody<{ confirm?: boolean }>(event)
  if (body?.confirm !== true) throw createError({ statusCode: 400, statusMessage: 'Confirmation required' })
  setResponseHeader(event, 'Cache-Control', 'no-store')
  return subscribeWhatsAppAccount(useRuntimeConfig(event))
})
