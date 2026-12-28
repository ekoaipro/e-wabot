type GraphError = { httpStatus: number | null, code: number | null }
type GraphResult<T> = { ok: true, value: T } | { ok: false, error: GraphError }
type GraphList<T> = { data?: T[], paging?: { next?: string } }
type Subscription = { id?: string, whatsapp_business_api_data?: { id?: string } }
type TokenData = { app_id?: string, is_valid?: boolean, expires_at?: number, scopes?: string[], error?: { code?: number } }
type ConnectionConfig = { whatsappBusinessAccountId: string, whatsappAppId: string, whatsappPhoneNumberId: string, whatsappAppSecret: string, whatsappAccessToken: string }
const graph = 'https://graph.facebook.com/v23.0'
const numericId = (value: string) => /^\d{5,30}$/.test(value)
const numericCode = (value: unknown) => typeof value === 'number' && Number.isSafeInteger(value) ? value : null

// No raw response bodies, authorization headers, secret values or URL queries
// are returned to the admin or logged.
async function graphRequest<T>(path: string, token: string, method: 'GET' | 'POST' = 'GET', query?: Record<string, string>): Promise<GraphResult<T>> {
  const url = new URL(graph + '/' + path)
  for (const [key, value] of Object.entries(query ?? {})) url.searchParams.set(key, value)
  try {
    const response = await fetch(url, {
      method, headers: { Authorization: 'Bearer ' + token, Accept: 'application/json' },
      redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(10000),
    })
    const payload = await response.json().catch(() => null)
    if (!response.ok || !payload || payload.error) {
      return { ok: false, error: { httpStatus: response.status, code: numericCode(payload?.error?.code) } }
    }
    return { ok: true, value: payload as T }
  }
  catch {
    return { ok: false, error: { httpStatus: null, code: null } }
  }
}

function containsId<T>(result: GraphResult<GraphList<T>>, matches: (item: T) => boolean): boolean | null {
  if (!result.ok || !Array.isArray(result.value.data)) return null
  if (result.value.data.some(matches)) return true
  // Do not report a definitive absence if there are unexamined pages.
  return result.value.paging?.next ? null : false
}

export async function inspectWhatsAppConnection(config: ConnectionConfig) {
  const wabaId = config.whatsappBusinessAccountId
  const appId = config.whatsappAppId
  const phoneNumberId = config.whatsappPhoneNumberId
  const configured = numericId(wabaId) && numericId(appId) && numericId(phoneNumberId)
    && Boolean(config.whatsappAccessToken && config.whatsappAppSecret)
  const unavailable = { ok: false as const, error: { httpStatus: null, code: null } }
  const [debug, phones, subscriptions] = configured ? await Promise.all([
    graphRequest<{ data?: TokenData }>('debug_token', appId + '|' + config.whatsappAppSecret, 'GET', { input_token: config.whatsappAccessToken }),
    graphRequest<GraphList<{ id?: string }>>(wabaId + '/phone_numbers', config.whatsappAccessToken, 'GET', { fields: 'id', limit: '100' }),
    graphRequest<GraphList<Subscription>>(wabaId + '/subscribed_apps', config.whatsappAccessToken),
  ]) : [unavailable, unavailable, unavailable] as const
  const token = debug.ok ? debug.value.data : undefined
  const tokenValid = typeof token?.is_valid === 'boolean' ? token.is_valid : null
  const tokenAppMatches = token?.app_id ? String(token.app_id) === appId : null
  const managementPermission = Array.isArray(token?.scopes) ? token.scopes.includes('whatsapp_business_management') : null
  const messagingPermission = Array.isArray(token?.scopes) ? token.scopes.includes('whatsapp_business_messaging') : null
  const phoneLinked = containsId<{id?:string}>(phones, item => String(item?.id ?? '') === phoneNumberId)
  const appSubscribed = containsId<Subscription>(subscriptions, item => String(item?.whatsapp_business_api_data?.id ?? item?.id ?? '') === appId)
  const canSubscribe = configured && tokenValid === true && tokenAppMatches === true
    && managementPermission === true && phoneLinked === true && appSubscribed === false
  return {
    wabaId, appId, phoneNumberId, configured, tokenValid, tokenAppMatches, managementPermission, messagingPermission,
    phoneLinked, appSubscribed, canSubscribe,
    expiresAt: typeof token?.expires_at === 'number' && token.expires_at > 0 ? token.expires_at : null,
    errors: {
      token: debug.ok ? (token?.error ? { httpStatus: null, code: numericCode(token.error.code) } : null) : debug.error,
      phones: phones.ok ? null : phones.error,
      subscriptions: subscriptions.ok ? null : subscriptions.error,
    },
  }
}

export async function subscribeWhatsAppAccount(config: ConnectionConfig) {
  const before = await inspectWhatsAppConnection(config)
  if (before.appSubscribed === true) return { changed: false, verified: true, status: before, error: null }
  if (!before.canSubscribe) return { changed: false, verified: false, status: before, error: null }
  // Only subscribe the configured WABA with a verified token for this app.
  // Do not override the callback URL or unsubscribe other apps.
  const result = await graphRequest<{ success?: boolean }>(config.whatsappBusinessAccountId + '/subscribed_apps', config.whatsappAccessToken, 'POST')
  if (!result.ok) return { changed: false, verified: false, status: before, error: result.error }
  const after = await inspectWhatsAppConnection(config)
  return { changed: result.value.success === true, verified: after.appSubscribed === true, status: after, error: null }
}
