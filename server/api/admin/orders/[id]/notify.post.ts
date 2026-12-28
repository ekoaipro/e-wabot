import { and, desc, eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../../../db'
import { customers, messages, orders } from '../../../../db/schema'
import { sendTextMessage } from '../../../../services/whatsapp'

const bodySchema = z.object({ message: z.string().trim().min(1).max(4096) })

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isSafeInteger(id) || id <= 0) throw createError({ statusCode: 400, statusMessage: 'Invalid order id' })
  const { message } = await readValidatedBody(event, bodySchema.parse)
  const db = useDb()
  const [order] = await db.select({ customerId: orders.customerId }).from(orders).where(eq(orders.id, id))
  if (!order) throw createError({ statusCode: 404, statusMessage: 'Order not found' })
  const [customer] = await db.select({ waId: customers.waId }).from(customers).where(eq(customers.id, order.customerId))
  const [inbound] = await db.select({ createdAt: messages.createdAt }).from(messages)
    .where(and(eq(messages.customerId, order.customerId), eq(messages.role, 'user')))
    .orderBy(desc(messages.createdAt)).limit(1)
  const age = inbound ? Date.now() - inbound.createdAt.getTime() : Infinity
  // Use a conservative 23-hour cutoff to avoid Meta's 24-hour service-window edge.
  if (!customer || age < 0 || age >= 23 * 60 * 60 * 1000) {
    throw createError({ statusCode: 409, statusMessage: 'Di luar jendela layanan WhatsApp. Gunakan template yang disetujui Meta.' })
  }
  try {
    const response = await sendTextMessage(customer.waId, message)
    return { status: 'accepted', messageId: response.messages?.[0]?.id ?? null, cost: 'service_window' }
  }
  catch (error: any) {
    console.error('[admin-notify] Meta rejected request', { orderId: id, code: error?.data?.error?.code ?? 'unknown' })
    throw createError({ statusCode: 502, statusMessage: 'WhatsApp menolak pengiriman. Periksa log server.' })
  }
})
