import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'

export const REVIEWER_SESSION_SECONDS = 8 * 60 * 60

export function equalSecret(a: string, b: string): boolean {
  return timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest())
}

function signature(payload: string, reviewerPassword: string, sessionPassword: string) {
  return createHmac('sha256', sessionPassword)
    .update('e-wabot:reviewer:v1\0').update(reviewerPassword).update('\0').update(payload)
    .digest('base64url')
}

export function makeReviewerToken(reviewerPassword: string, sessionPassword: string, now = Date.now()) {
  const expires = Math.floor(now / 1000) + REVIEWER_SESSION_SECONDS
  const payload = expires + '.' + randomBytes(16).toString('hex')
  return payload + '.' + signature(payload, reviewerPassword, sessionPassword)
}

export function verifyReviewerToken(token: string, reviewerPassword: string, sessionPassword: string, now = Date.now()): boolean {
  if (reviewerPassword.length < 24 || sessionPassword.length < 32 || token.length > 128) return false
  const match = /^(\d{1,12})\.([a-f0-9]{32})\.([A-Za-z0-9_-]{43})$/.exec(token)
  if (!match) return false
  const [, expires, nonce, mac] = match
  if (!expires || !nonce || !mac) return false
  const timestamp = Math.floor(now / 1000)
  if (Number(expires) <= timestamp || Number(expires) > timestamp + REVIEWER_SESSION_SECONDS) return false
  return equalSecret(mac, signature(expires + '.' + nonce, reviewerPassword, sessionPassword))
}
