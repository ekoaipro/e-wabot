import { createHash, randomBytes } from 'node:crypto'
import { candidateDb } from '../db/coexistence'

type Event = Parameters<typeof getCookie>[0]
export const coexistenceCookie = 'ewabot-coexistence-proof'
export const coexistenceHash = (value: string) => createHash('sha256').update(value).digest('hex')
export const coexistenceRandom = () => randomBytes(32).toString('hex')

export function coexistenceConfig(event: Event) {
  const c = useRuntimeConfig(event)
  const appId = String(c.whatsappAppId || '')
  const configurationId = String(c.whatsappEmbeddedSignupConfigId || '')
  const url = String(c.coexistenceDatabaseUrl || '')
  const key = String(c.coexistenceEncryptionKey || '')
  const appSecret = String(c.whatsappAppSecret || '')
  const keyBytes = Buffer.from(key,'base64')
  // Never start this new flow on production during review; use a separately provisioned Preview DB.
  const enabled = process.env.VERCEL_ENV === 'preview' && String(c.coexistenceEnabled) === 'true'
    && /^\d{5,30}$/.test(appId) && /^\d{5,30}$/.test(configurationId)
    && !!appSecret && !!url && url !== process.env.DATABASE_URL
    && keyBytes.length === 32 && keyBytes.toString('base64') === key
  return { enabled, appId, configurationId, url, key, appSecret }
}

export async function requireCoexistenceMutation(event: Event) {
  await requireAdmin(event)
  setResponseHeader(event, 'Cache-Control', 'private, no-store')
  const origin = getRequestHeader(event,'origin')
  const host = getRequestHeader(event,'host')
  const site = getRequestHeader(event,'sec-fetch-site')
  if (!origin || origin !== 'https://' + host || (site && site !== 'same-origin')) throw createError({statusCode:403,statusMessage:'Invalid origin'})
  const config = coexistenceConfig(event)
  if (!config.enabled) throw createError({statusCode:503,statusMessage:'Coexistence staging is disabled'})
  return { config, db: candidateDb(config.url) }
}
