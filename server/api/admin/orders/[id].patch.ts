import { and, desc, eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../../db'
import { customers, messages, orderNotifications, orders } from '../../../db/schema'
import { sendTextMessage } from '../../../services/whatsapp'

const bodySchema = z.object({
  status: z.enum(['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']),
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isSafeInteger(id) || id <= 0) throw createError({ statusCode: 400, statusMessage: 'Invalid order id' })
  const { status } = await readValidatedBody(event, bodySchema.parse)
  const db = useDb()
  const [existing] = await db.select().from(orders).where(eq(orders.id, id))
  if (!existing) throw createError({ statusCode: 404, statusMessage: 'Order not found' })
  if (existing.status === status) return { ...existing, notification: 'unchanged' }

  const [updated] = await db.update(orders).set({ status }).where(and(eq(orders.id, id), eq(orders.status, existing.status))).returning()
  if (!updated) throw createError({ statusCode: 409, statusMessage: 'Order was changed by another administrator. Refresh and retry.' })
  if (status !== 'confirmed') return { ...updated, notification: 'not_applicable' }

  // Only free-form WhatsApp messages within the customer-initiated 24-hour window.
  // Outside this window a Meta-approved template is required; never silently attempt text.
  const [lastInbound] = await db.select({ createdAt: messages.createdAt }).from(messages)
    .where(and(eq(messages.customerId, updated.customerId), eq(messages.role, 'user')))
    .orderBy(desc(messages.createdAt)).limit(1)
  const [customer] = await db.select({ waId: customers.waId }).from(customers)
    .where(eq(customers.id, updated.customerId))
  const eligible = !!customer && !!lastInbound && (Date.now() - lastInbound.createdAt.getTime() < 23 * 60 * 60 * 1000)
    && (Date.now() >= lastInbound.createdAt.getTime())
  const [record] = await db.insert(orderNotifications).values({
    orderId: id, status: 'confirmed', deliveryStatus: eligible ? 'pending' : 'outside_window',
  }).onConflictDoNothing().returning({ id: orderNotifications.id })
  if (!record) return { ...updated, notification: 'already_processed' }
  if (!eligible || !customer) return { ...updated, notification: 'outside_window' }

  const amount = updated.currency === 'IDR'
    ? new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(updated.totalCents / 100)
    : new Intl.NumberFormat('en-US', { style: 'currency', currency: updated.currency }).format(updated.totalCents / 100)
  const body = `✅ *Pesanan #${updated.id} Dikonfirmasi*\n\nPesanan Anda senilai *${amount}* telah dikonfirmasi oleh toko.\n\nTerima kasih sudah berbelanja!\n\nCatatan: konfirmasi pesanan tidak berarti pembayaran telah diverifikasi.`
  try {
    const result = await sendTextMessage(customer.waId, body)
    await db.update(orderNotifications).set({ deliveryStatus: 'accepted', graphMessageId: result.messages?.[0]?.id ?? null })
      .where(eq(orderNotifications.id, record.id))
    return { ...updated, notification: 'accepted' }
  }
  catch (error: any) {
    const code = String(error?.data?.error?.code ?? error?.statusCode ?? 'unknown').slice(0, 50)
    await db.update(orderNotifications).set({ deliveryStatus: 'failed', errorCode: code })
      .where(eq(orderNotifications.id, record.id))
    return { ...updated, notification: 'failed' }
  }
})
