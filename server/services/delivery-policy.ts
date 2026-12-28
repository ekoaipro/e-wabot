// A timeout, invalid acknowledgement, or transport failure may have sent the
// message anyway. Never classify those as retryable.
export function classifyGraphError(error: unknown): { status: 'failed' | 'unknown', errorCode: number | null } {
  const e = error as { statusCode?: number, status?: number, data?: { error?: { code?: number } } } | null
  const http = e?.statusCode ?? e?.status
  const rawCode = e?.data?.error?.code
  const code = typeof rawCode === 'number' && Number.isSafeInteger(rawCode) && rawCode > 0 ? rawCode : null
  const rejected = typeof http === 'number' && [400, 401, 403, 404, 422, 429].includes(http) && code !== null
  return { status: rejected ? 'failed' : 'unknown', errorCode: code }
}

export function retryDeadline(timestamp?: string, now = Date.now()): Date | null {
  if (!timestamp || !/^\d+$/.test(timestamp)) return null
  const milliseconds = Number(timestamp) * 1000
  const deadline = milliseconds + 23 * 60 * 60 * 1000
  return Number.isFinite(milliseconds) && milliseconds <= now && deadline > now ? new Date(deadline) : null
}
