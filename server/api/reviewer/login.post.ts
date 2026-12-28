import { createHash, timingSafeEqual } from 'node:crypto'
import { z } from 'zod'

const bodySchema = z.object({ password: z.string().min(1).max(512) })

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const expected = String(config.reviewerPassword || '')
  if (expected.length < 24) {
    throw createError({ statusCode: 503, statusMessage: 'Reviewer access is not configured' })
  }
  const { password } = await readValidatedBody(event, bodySchema.parse)
  const actualHash = createHash('sha256').update(password).digest()
  const expectedHash = createHash('sha256').update(expected).digest()
  if (!timingSafeEqual(actualHash, expectedHash)) {
    throw createError({ statusCode: 401, statusMessage: 'Invalid credentials' })
  }
  const session = await useAdminSession(event)
  await session.update({ reviewer: true })
  return { ok: true }
})
