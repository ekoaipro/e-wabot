import { requireAdmin } from '../../utils/adminSession'

/**
 * Admin-only integration readiness. Never return credentials or tokens.
 * A configured variable is not proof that Meta or Gemini credentials work.
 */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const config = useRuntimeConfig()
  const checks = {
    database: Boolean(process.env.DATABASE_URL),
    whatsappAccessToken: Boolean(config.whatsappAccessToken),
    whatsappPhoneNumberId: Boolean(config.whatsappPhoneNumberId),
    whatsappAppSecret: Boolean(config.whatsappAppSecret),
    whatsappVerifyToken: Boolean(config.whatsappVerifyToken),
    geminiApiKey: Boolean(process.env.GOOGLE_GENERATIVE_AI_API_KEY),
    adminPassword: Boolean(config.adminPassword),
    sessionPassword: Boolean(config.sessionPassword),
  }
  return {
    checks,
    whatsappReadyToConfigure: checks.whatsappAccessToken
      && checks.whatsappPhoneNumberId
      && checks.whatsappAppSecret
      && checks.whatsappVerifyToken,
    note: 'Presence checks only. Live API connectivity and webhook subscription must be verified separately.',
  }
})
