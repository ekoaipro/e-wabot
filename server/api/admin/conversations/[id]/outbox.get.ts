import { desc, eq } from 'drizzle-orm'
import { useDb } from '../../../../db'
import { whatsappOutbox } from '../../../../db/schema'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isSafeInteger(id) || id <= 0) throw createError({ statusCode: 400, statusMessage: 'Invalid customer id' })
  const rows = await useDb().select().from(whatsappOutbox).where(eq(whatsappOutbox.customerId, id))
    .orderBy(desc(whatsappOutbox.id)).limit(50)
  return rows.map(row => ({
    id: row.id, text: row.payload.text, status: row.status, attempts: row.attempts,
    errorCode: row.errorCode, updatedAt: row.updatedAt,
    canRetry: ['failed', 'queued'].includes(row.status) && row.attempts < 3
      && !!row.retryUntil && row.retryUntil.getTime() > Date.now(),
  }))
})
