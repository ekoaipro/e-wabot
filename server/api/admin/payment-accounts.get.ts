import { asc } from 'drizzle-orm'
import { useDb } from '../../db'
import { paymentAccounts } from '../../db/schema'
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  return useDb().select().from(paymentAccounts).orderBy(asc(paymentAccounts.id))
})
