import { pgTable, varchar, text, timestamp } from 'drizzle-orm/pg-core'

// Separate candidate-only database. Intentionally not exported from the live commerce schema.
export const coexistenceAttempts = pgTable('coexistence_signup_attempts', {
  id: varchar('id', { length: 64 }).primaryKey(),
  browserHash: varchar('browser_hash', { length: 64 }).notNull(),
  status: varchar('status', { length: 20 }).notNull().$type<'pending'|'exchanging'|'verified'|'failed'>(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  appId: varchar('app_id', { length: 30 }).notNull(),
  wabaId: varchar('waba_id', { length: 30 }),
  phoneNumberId: varchar('phone_number_id', { length: 30 }),
  encryptedToken: text('encrypted_token'),
  tokenExpiresAt: timestamp('token_expires_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})
