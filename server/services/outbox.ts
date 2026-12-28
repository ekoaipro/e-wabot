import { and, eq, gt, inArray, lt, sql } from 'drizzle-orm'
import { useDb } from '../db'
import { customers, whatsappOutbox } from '../db/schema'
import { classifyGraphError } from './delivery-policy'
import { routeFor } from './whatsapp-routing'
import { sendInteractive, sendTextMessage } from './whatsapp'

export async function sendOutboxItem(id: number, retry = false) {
  const config = useRuntimeConfig()
  const route = routeFor(config.whatsappBusinessAccountId, config.whatsappPhoneNumberId)
  if (!route) return null
  const db = useDb()
  const [item] = await db.update(whatsappOutbox)
    .set({ status: 'sending', attempts: sql`${whatsappOutbox.attempts} + 1`, updatedAt: new Date(), errorCode: null })
    .where(and(eq(whatsappOutbox.id, id),
      retry ? inArray(whatsappOutbox.status, ['failed', 'queued']) : eq(whatsappOutbox.status, 'queued'),
      lt(whatsappOutbox.attempts, 3),
      sql`${whatsappOutbox.payload}->'routing'->>'wabaId' = ${route.wabaId}`,
      sql`${whatsappOutbox.payload}->'routing'->>'phoneNumberId' = ${route.phoneNumberId}`,
      ...(retry ? [gt(whatsappOutbox.retryUntil, new Date())] : [])))
    .returning()
  if (!item) return null

  let result: { status: 'accepted' | 'failed' | 'unknown', graphMessageId?: string, errorCode?: number | null }
  try {
    const [customer] = await db.select({ waId: customers.waId }).from(customers).where(eq(customers.id, item.customerId))
    if (!customer) throw new Error('Customer missing')
    const response = item.payload.kind === 'text'
      ? await sendTextMessage(customer.waId, item.payload.text)
      : await sendInteractive(customer.waId, item.payload)
    const id = response?.messages?.[0]?.id
    result = typeof id === 'string' && id ? { status: 'accepted', graphMessageId: id } : { status: 'unknown' }
  }
  catch (error) {
    result = classifyGraphError(error)
  }
  // If this write itself fails the durable status remains 'sending'. An
  // administrator must investigate rather than blind-retry an ambiguous send.
  await db.update(whatsappOutbox).set({ ...result, updatedAt: new Date() }).where(eq(whatsappOutbox.id, id))
  return { status: result.status }
}
