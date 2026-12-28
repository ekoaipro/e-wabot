function safeId(value: unknown): string | null {
  if (typeof value === 'number' && Number.isSafeInteger(value) && value > 0) value = String(value)
  return typeof value === 'string' && /^\d{5,30}$/.test(value) ? value : null
}

// Until per-account credentials and data isolation are implemented, accept only
// the explicitly configured account. Never reply via the default test phone to another WABA.
export function matchesActiveWhatsAppAccount(entryId: unknown, phoneId: unknown, configuredWaba: unknown, configuredPhone: unknown): boolean {
  const waba = safeId(configuredWaba)
  const phone = safeId(configuredPhone)
  return !!waba && !!phone && safeId(entryId) === waba && safeId(phoneId) === phone
}
