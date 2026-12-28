// Server-only. Never expose code, access token, app secret, Graph URL or raw error.
type Candidate = { wabaId: string, phoneNumberId: string }
type Config = { appId: string, appSecret: string }
const GRAPH = 'https://graph.facebook.com/v26.0'
const isId = (value: unknown) => typeof value === 'string' && /^\d{5,30}$/.test(value)
type Fetcher = typeof fetch

async function graph(path: string, params: Record<string,string>, bearer: string | undefined, fetcher: Fetcher): Promise<any> {
  const url = new URL(GRAPH + '/' + path)
  for (const [key,value] of Object.entries(params)) url.searchParams.set(key,value)
  try {
    const res = await fetcher(url, { method:'GET', headers: { Accept:'application/json', ...(bearer ? { Authorization: 'Bearer ' + bearer } : {}) }, redirect:'error', cache:'no-store', signal:AbortSignal.timeout(12000) })
    const data = await res.json()
    if (!res.ok || !data || data.error) throw new Error('Graph request failed')
    return data
  } catch { throw new Error('Meta request failed') }
}

export async function exchangeAndVerifyCoexistence(code: string, candidate: Candidate, config: Config, fetcher: Fetcher = fetch) {
  if (!isId(config.appId) || !config.appSecret || !isId(candidate.wabaId) || !isId(candidate.phoneNumberId) || typeof code !== 'string' || !code || code.length > 4096) throw new Error('Invalid onboarding input')
  const reply = await graph('oauth/access_token', { client_id: config.appId, client_secret: config.appSecret, code }, undefined, fetcher)
  const token = reply.access_token
  if (typeof token !== 'string' || !token || token.length > 8192) throw new Error('Missing exchanged token')
  const debug = await graph('debug_token', { input_token: token }, config.appId + '|' + config.appSecret, fetcher)
  const d = debug.data
  if (d?.is_valid !== true || String(d.app_id) !== config.appId ||
      !Array.isArray(d.scopes) || !d.scopes.includes('whatsapp_business_management') ||
      !d.scopes.includes('whatsapp_business_messaging')) throw new Error('Token authorization not verified')
  if (typeof d.expires_at === 'number' && d.expires_at > 0 && d.expires_at <= Math.floor(Date.now()/1000)) throw new Error('Token expired')
  const [phones, phone] = await Promise.all([
    graph(candidate.wabaId + '/phone_numbers', { fields:'id', limit:'100' }, token, fetcher),
    graph(candidate.phoneNumberId, { fields:'id' }, token, fetcher),
  ])
  if (!Array.isArray(phones.data) || !phones.data.some((p: any)=>String(p?.id)===candidate.phoneNumberId) || String(phone.id)!==candidate.phoneNumberId) throw new Error('Phone ownership not verified')
  return { accessToken: token as string, expiresAt: typeof d.expires_at === 'number' && d.expires_at > 0 ? new Date(d.expires_at * 1000) : null }
}
