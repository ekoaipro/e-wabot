import { z } from 'zod'
import { useDb } from '../../db'
import { paymentAccounts } from '../../db/schema'
const schema = z.object({ type: z.enum(['bank','ewallet']), provider: z.string().trim().min(1).max(60), accountNumber: z.string().trim().min(1).max(100), accountName: z.string().trim().min(1).max(150), active: z.boolean().default(false) })
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const body = await readValidatedBody(event, schema.parse)
  if (body.active && (/contoh|demo|dummy|test/i.test(body.accountNumber) || /contoh|demo|dummy|test/i.test(body.accountName))) throw createError({ statusCode: 400, statusMessage: 'Ganti data contoh sebelum mengaktifkan rekening.' })
  const [row] = await useDb().insert(paymentAccounts).values(body).returning()
  return row
})
