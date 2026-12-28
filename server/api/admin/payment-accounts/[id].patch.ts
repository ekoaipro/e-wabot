import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../../db'
import { paymentAccounts } from '../../../db/schema'
const schema = z.object({ type: z.enum(['bank','ewallet']), provider: z.string().trim().min(1).max(60), accountNumber: z.string().trim().min(1).max(100), accountName: z.string().trim().min(1).max(150), active: z.boolean() })
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isSafeInteger(id) || id <= 0) throw createError({ statusCode: 400 })
  const body = await readValidatedBody(event, schema.parse)
  if (body.active && (/contoh|demo|dummy|test/i.test(body.accountNumber) || /contoh|demo|dummy|test/i.test(body.accountName))) throw createError({ statusCode: 400, statusMessage: 'Ganti data contoh sebelum mengaktifkan rekening.' })
  const [row] = await useDb().update(paymentAccounts).set(body).where(eq(paymentAccounts.id, id)).returning()
  if (!row) throw createError({ statusCode: 404 })
  return row
})
