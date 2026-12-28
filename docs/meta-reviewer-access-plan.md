# Meta App Review — reviewer access

Draft; no production deployment or credentials configured.

The reviewer portal uses a distinct HTTP-only, Secure (outside dev), SameSite Strict cookie scoped to /api/reviewer. The session is signed and expires after eight hours. Rotating or removing NUXT_REVIEWER_PASSWORD revokes existing sessions; it must be distinct from the admin password and at least 24 characters of high entropy. NUXT_SESSION_PASSWORD must be at least 32 characters. No database or Graph operations on reviewer endpoints. The protected demo endpoint returns fictional examples only. Reviewer session does not grant admin role. The preview is intentionally not proof of a live integration.

## Before production
- Run dependency install, Nuxt build and typecheck. Test browser login, logout, expiry, cookie scope, origin restrictions, and verify reviewer-only sessions are refused by all admin endpoints.
- Configure durable shared login rate limiting at the edge; current throttle is only per runtime instance, not global on Vercel.
- Confirm privacy, terms and deletion routes.
- Record the actual admin dashboard connection checks and real test-number inbound/outbound WhatsApp flow separately, using only owner-approved test data. Meta may require access to functional test interactions; the fictional demo alone may not be sufficient.
- Supply reviewer URL and distinct credentials only after verifying access. Keep the account available for the period requested by Meta, rotate if compromised.
- Do not claim Coexistence or Embedded Signup is working until implemented and tested.

## Unit checks
Node 24: `node --test tests/reviewer-token.test.mjs` checks token integrity, expiry, rotation and nonce uniqueness.

No secret committed. No production database changes or merge without owner approval.
