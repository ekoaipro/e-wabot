import { equalSecret, makeReviewerToken, REVIEWER_SESSION_SECONDS, verifyReviewerToken } from './reviewer-token'

type ReviewerEvent = Parameters<typeof getCookie>[0]
const cookieName = 'ewabot-reviewer-v1'
const attempts = new Map<string, { count: number; until: number }>()
const windowMs = 10 * 60 * 1000

function secrets() {
  const config = useRuntimeConfig()
  const password = String(config.reviewerPassword || '')
  const session = String(config.sessionPassword || '')
  const admin = String(config.adminPassword || '')
  const enabled = password.length >= 24 && session.length >= 32 && !equalSecret(password, admin)
  return { password, session, enabled }
}

export function protectReviewerRequest(event: ReviewerEvent) {
  setResponseHeader(event, 'Cache-Control', 'private, no-store')
  setResponseHeader(event, 'X-Robots-Tag', 'noindex, nofollow')
}

export function protectReviewerMutation(event: ReviewerEvent) {
  protectReviewerRequest(event)
  // These endpoints are intended for same-origin browser forms only.
  const site = getRequestHeader(event, 'sec-fetch-site')
  if (site && site !== 'same-origin') {
    throw createError({ statusCode: 403, statusMessage: 'Cross-origin request denied' })
  }
  if (!getRequestHeader(event, 'origin') && site !== 'same-origin') {
    throw createError({ statusCode: 403, statusMessage: 'Origin required' })
  }
  const origin = getRequestHeader(event, 'origin')
  // Production uses HTTPS. Compare host including port with the request host.
  if (origin) {
    const requestHost = getRequestHeader(event, 'host')
    let valid = false
    try {
      const url = new URL(origin)
      valid = url.host === requestHost && (url.protocol === 'https:' || (import.meta.dev && url.protocol === 'http:'))
    } catch { /* invalid Origin */ }
    if (!valid) throw createError({ statusCode: 403, statusMessage: 'Invalid origin' })
  }
}

export function reviewerLogin(event: ReviewerEvent, password: string) {
  const configured = secrets()
  if (!configured.enabled) throw createError({ statusCode: 503, statusMessage: 'Reviewer access is not configured' })
  const now = Date.now()
  for (const [key, value] of attempts) if (value.until <= now) attempts.delete(key)
  // Per-instance throttle; use a shared edge limiter before enabling production access.
  const key = getRequestIP(event) || 'unknown'
  const existing = attempts.get(key)
  if ((!existing && attempts.size >= 1000) || (existing && existing.count >= 10)) {
    setResponseHeader(event, 'Retry-After', '600')
    throw createError({ statusCode: 429, statusMessage: 'Too many attempts' })
  }
  if (!equalSecret(password, configured.password)) {
    attempts.set(key, { count: (existing?.count || 0) + 1, until: existing?.until || now + windowMs })
    throw createError({ statusCode: 401, statusMessage: 'Invalid credentials' })
  }
  attempts.delete(key)
  setCookie(event, cookieName, makeReviewerToken(configured.password, configured.session), {
    httpOnly: true, secure: !import.meta.dev, sameSite: 'strict', path: '/api/reviewer', maxAge: REVIEWER_SESSION_SECONDS,
  })
}

export function reviewerAuthenticated(event: ReviewerEvent): boolean {
  const configured = secrets()
  return configured.enabled && verifyReviewerToken(getCookie(event, cookieName) || '', configured.password, configured.session)
}

export function requireReviewer(event: ReviewerEvent) {
  protectReviewerRequest(event)
  if (!reviewerAuthenticated(event)) throw createError({ statusCode: 401, statusMessage: 'Reviewer login required' })
}

export function reviewerLogout(event: ReviewerEvent) {
  deleteCookie(event, cookieName, { httpOnly: true, secure: !import.meta.dev, sameSite: 'strict', path: '/api/reviewer' })
}
