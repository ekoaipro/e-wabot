// Keep raw Meta session payloads and authorization codes out of logs.
export type SignupCandidate = { phoneNumberId: string, wabaId: string, businessId: string | null, coexistence: true }
const id = (value: unknown): string | null => typeof value === 'string' && /^\d{5,30}$/.test(value) ? value : null

export function parseCoexistenceEvent(origin: string, input: unknown): SignupCandidate | null {
  if (origin !== 'https://www.facebook.com' && origin !== 'https://web.facebook.com') return null
  let event: any
  try {
    if (typeof input === 'string' && input.length > 32768) return null
    event = typeof input === 'string' ? JSON.parse(input) : input
  } catch { return null }
  if (event?.type !== 'WA_EMBEDDED_SIGNUP' || event.event !== 'FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING') return null
  const data = event.data
  if (!data || data.is_on_biz_app === false) return null
  // v4 uses waba_id; v5 uses messaging_account_ids. Reject ambiguous multi-account results.
  const accounts = Array.isArray(data.messaging_account_ids) ? data.messaging_account_ids : null
  if (accounts && accounts.length !== 1) return null
  const wabaId = id(accounts ? accounts[0] : data.waba_id)
  if (accounts && data.waba_id != null && id(data.waba_id) !== wabaId) return null
  const phoneNumberId = id(data.phone_number_id)
  if (!phoneNumberId || !wabaId) return null
  return { phoneNumberId, wabaId, businessId: id(data.business_id), coexistence: true }
}
