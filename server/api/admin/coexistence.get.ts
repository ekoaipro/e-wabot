export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  setResponseHeader(event, 'Cache-Control', 'private, no-store')
  const config = useRuntimeConfig(event)
  return {
    appId: String(config.whatsappAppId),
    configurationId: String(config.whatsappEmbeddedSignupConfigId),
    mode: 'development',
    activePhoneNumberId: String(config.whatsappPhoneNumberId || ''),
    // Intentionally disabled until secure state, candidate persistence and migration are ready.
    canLaunch: false,
  }
})
