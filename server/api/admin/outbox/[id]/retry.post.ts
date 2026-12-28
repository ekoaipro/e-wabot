import { sendOutboxItem } from '../../../../services/outbox'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const origin = getHeader(event, 'origin')
  if (!origin || origin !== getRequestURL(event).origin) {
    throw createError({ statusCode: 403, statusMessage: 'Invalid origin' })
  }
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isSafeInteger(id) || id <= 0) throw createError({ statusCode: 400, statusMessage: 'Invalid outbox id' })
  const result = await sendOutboxItem(id, true)
  if (!result) throw createError({ statusCode: 409, statusMessage: 'Message cannot be retried' })
  return result
})
