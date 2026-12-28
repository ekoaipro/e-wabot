import { coexistenceAttempts } from '../../../db/coexistence-schema'
export default defineEventHandler(async (event) => {
  const { config, db } = await requireCoexistenceMutation(event)
  const id = coexistenceRandom()
  const proof = coexistenceRandom()
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000)
  try {
    await db.insert(coexistenceAttempts).values({id, browserHash:coexistenceHash(proof), status:'pending', expiresAt, appId:config.appId})
  } catch { throw createError({statusCode:503,statusMessage:'Candidate storage unavailable'}) }
  setCookie(event,coexistenceCookie,proof,{httpOnly:true,secure:true,sameSite:'strict',path:'/api/admin/coexistence',maxAge:600})
  return { id, expiresAt:expiresAt.toISOString() }
})
