import { z } from 'zod'

const schema = z.object({ password: z.string().min(1).max(512) })

export default defineEventHandler(async (event) => {
  protectReviewerMutation(event)
  const { password } = await readValidatedBody(event, schema.parse)
  reviewerLogin(event, password)
  return { ok: true }
})
