import { z } from 'zod'
import { inspectWhatsAppConnection } from '../../services/whatsapp-connection'

const ids=z.object({wabaId:z.string().regex(/^\d{5,30}$/),phoneNumberId:z.string().regex(/^\d{5,30}$/)})
export default defineEventHandler(async(event)=>{
  await requireAdmin(event)
  setResponseHeader(event,'Cache-Control','private, no-store')
  const candidate=ids.safeParse(getQuery(event))
  if(!candidate.success) throw createError({statusCode:400,statusMessage:'Invalid account identifiers'})
  const config=useRuntimeConfig(event)
  return inspectWhatsAppConnection({...config,whatsappBusinessAccountId:candidate.data.wabaId,whatsappPhoneNumberId:candidate.data.phoneNumberId})
})
