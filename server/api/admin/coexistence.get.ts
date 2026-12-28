import { candidateDb } from '../../db/coexistence'
import { coexistenceAttempts } from '../../db/coexistence-schema'
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  setResponseHeader(event,'Cache-Control','private, no-store')
  const runtime = useRuntimeConfig(event)
  const config = coexistenceConfig(event)
  let storageReady = false
  if (config.enabled) {
    try {
      await candidateDb(config.url).select({id:coexistenceAttempts.id}).from(coexistenceAttempts).limit(1)
      storageReady = true
    } catch { /* Fail closed without leaking database diagnostics. */ }
  }
  return {appId:config.appId,configurationId:config.configurationId,mode:'development',activePhoneNumberId:String(runtime.whatsappPhoneNumberId || ''),canLaunch:config.enabled && storageReady}
})
