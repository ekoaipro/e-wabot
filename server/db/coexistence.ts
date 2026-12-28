import { neon } from '@neondatabase/serverless'
import { drizzle } from 'drizzle-orm/neon-http'
import * as schema from './coexistence-schema'

export function candidateDb(url: string) {
  if (!url || url === process.env.DATABASE_URL) throw new Error('Dedicated candidate database required')
  return drizzle(neon(url), { schema })
}
