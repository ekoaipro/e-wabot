import { z } from 'zod'
import { and, eq, gt } from 'drizzle-orm'
import { coexistenceAttempts as attempts } from '../../../db/coexistence-schema'
import { exchangeAndVerifyCoexistence } from '../../../services/coexistence-exchange'
import { sealCandidateToken } from '../../../services/coexistence-credentials'

const numeric = z.string().regex(/^\d{5,30}$/)
const schema = z.object({id:z.string().regex(/^[a-f0-9]{64}$/),code:z.string().min(1).max(4096),candidate:z.object({wabaId:numeric,phoneNumberId:numeric,coexistence:z.literal(true)})})
export default defineEventHandler(async (event) => {
  const { config, db } = await requireCoexistenceMutation(event)
  const body = await readValidatedBody(event, schema.parse)
  const proof = getCookie(event, coexistenceCookie)
  if (!proof || !/^[a-f0-9]{64}$/.test(proof)) throw createError({statusCode:409,statusMessage:'Onboarding session expired'})
  // Atomic claim prevents concurrent reuse even across serverless instances.
  const claimed = await db.update(attempts).set({status:'exchanging',updatedAt:new Date()})
    .where(and(eq(attempts.id,body.id),eq(attempts.browserHash,coexistenceHash(proof)),eq(attempts.appId,config.appId),eq(attempts.status,'pending'),gt(attempts.expiresAt,new Date())))
    .returning({id:attempts.id}).catch(()=>null)
  if (!claimed?.length) throw createError({statusCode:409,statusMessage:'Onboarding session unavailable or already used'})
  deleteCookie(event,coexistenceCookie,{path:'/api/admin/coexistence',httpOnly:true,secure:true,sameSite:'strict'})
  try {
    const verified = await exchangeAndVerifyCoexistence(body.code,body.candidate,config)
    const encryptedToken = sealCandidateToken(verified.accessToken,config.appId,body.candidate,config.key)
    const saved = await db.update(attempts).set({
      status:'verified',wabaId:body.candidate.wabaId,phoneNumberId:body.candidate.phoneNumberId,
      encryptedToken,tokenExpiresAt:verified.expiresAt,updatedAt:new Date(),
    }).where(and(eq(attempts.id,body.id),eq(attempts.status,'exchanging'))).returning({id:attempts.id})
    if (!saved.length) throw new Error('Candidate not saved')
    return { status:'verified_candidate', wabaId:body.candidate.wabaId,phoneNumberId:body.candidate.phoneNumberId }
  } catch {
    await db.update(attempts).set({status:'failed',updatedAt:new Date()}).where(and(eq(attempts.id,body.id),eq(attempts.status,'exchanging'))).catch(()=>undefined)
    // An exchange may already have succeeded at Meta. Do not retry the same code.
    throw createError({statusCode:502,statusMessage:'Candidate verification or storage failed; inspect Meta onboarding before retrying'})
  }
})
