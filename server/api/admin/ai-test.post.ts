import { google } from '@ai-sdk/google'
import { generateText } from 'ai'
import { z } from 'zod'

const bodySchema = z.object({
  prompt: z.string().trim().min(1).max(500),
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const body = await readValidatedBody(event, bodySchema.parse)
  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    throw createError({ statusCode: 503, statusMessage: 'Gemini API key is not configured' })
  }

  try {
    const result = await generateText({
      model: google('gemini-3.5-flash-lite'),
      system: 'You are a helpful WhatsApp shop assistant. Reply briefly in Indonesian. This is a safe connectivity test; do not access or modify customer data or place orders.',
      prompt: body.prompt,
      maxOutputTokens: 200,
    })
    return { ok: true, model: 'gemini-3.5-flash-lite', reply: result.text }
  }
  catch (error) {
    console.error('[admin-ai-test] Gemini request failed', error)
    throw createError({ statusCode: 502, statusMessage: 'Gemini request failed; check Vercel runtime logs' })
  }
})
