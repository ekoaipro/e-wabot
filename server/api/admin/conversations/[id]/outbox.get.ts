import { desc, eq } from 'drizzle-orm'
import { useDb } from '../../../../db'
import { outboxMatchesRoute, routeFor } from '../../../../services/whatsapp-routing'
import { whatsappOutbox } from '../../../../db/schema'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isSafeInteger(id) || id <= 0) throw createError({ statusCode: 400, statusMessage: 'Invalid customer id' })
  const config = useRuntimeConfig(event)
  const route = routeFor(config.whatsappBusinessAccountId,config.whatsappPhoneNumberId)
  const rows = await useDb().select().from(whatsappOutbox).where(eq(whatsappOutbox.customerId, id))
    .orderBy(desc(whatsappOutbox.id)).limit(50)
  return rows.map(row => ({
    id: row.id, text: row.payload.text, status: row.status, attempts: row.attempts,
    errorCode: row.errorCode, updatedAt: row.updatedAt,
    routingMatches: outboxMatchesRoute(route,row.payload),
    canRetry: outboxMatchesRoute(route,row.payload) && ['failed', 'queued'].includes(row.status) && row.attempts < 3
      && !!row.retryUntil && row.retryUntil.getTime() > Date.now(),
  }))
})
