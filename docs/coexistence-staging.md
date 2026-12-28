# Coexistence staging (not activated)

Meta App Review is ongoing. Do not merge or enable production onboarding. The branch intentionally blocks all onboarding outside Vercel Preview.

Implemented: admin-only SDK launch (explicit v4, Coexistence feature type), two-step preparation/launch, strict origin parser, browser-bound single-use DB attempt, code exchange on server, Graph validation of app/scopes/phone/WABA, authenticated encryption bound to app and account, candidate-only database and additive SQL, webhook routing guard. SDK callback and postMessage must both be received. No automatic register, subscribe, send, history sync, or active-number replacement.

## Staging setup (not performed)
1. Provision a new dedicated candidate database/Neon branch and independently verify it is NOT the production DB. Run only server/db/coexistence-migrations/001_candidate_attempts.sql there. This migration is not part of the commerce schema.
2. Configure branch-scoped Preview secrets NUXT_COEXISTENCE_DATABASE_URL, NUXT_COEXISTENCE_ENCRYPTION_KEY (32 random bytes, canonical base64), NUXT_WHATSAPP_APP_SECRET, NUXT_SESSION_PASSWORD and NUXT_ADMIN_PASSWORD (separate staging values where appropriate). Set NUXT_COEXISTENCE_ENABLED=true only after Meta eligibility is confirmed and the domain is configured. Do not use production credentials for staging admin authentication.
3. Verify the actual allowed Meta domain, App Review/Tech Provider eligibility and configuration ID before launching. Verify one-time proof, expiry/replay rejection, failed exchange recovery, DB outage, and that no production data changes. A verified token proves access to that WABA and phone, not business ownership or Coexistence eligibility by itself; confirm in Meta.
4. The SDK may omit the phone ID on some flows; this implementation fails closed rather than guessing. Implement safe server-side discovery and explicit account selection before supporting such flows.
5. Failed or interrupted exchanges may have already linked an account on Meta; inspect Meta before restarting, never retry a code. Revoke unused candidate tokens or remove unused records in an approved cleanup procedure. No automatic cleanup job yet.

After staging: separate explicit activation, per-account credential routing and customer/outbox isolation, subscription/rollback and echo/history/state-sync handling. Existing number remains configured by the original environment variables. Never respond to app echoes or sync contacts/history without owner authorization.

Unit tests (Node 24): node --test tests/coexistence.test.mjs tests/coexistence-exchange.test.mjs. Mock Graph only; no actual Meta requests in tests.
