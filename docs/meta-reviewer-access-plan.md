# Meta App Review — reviewer access implementation plan

Status: design only; not deployed. Production credentials and data remain unchanged.

## Current state verified on main
- `app/pages/admin/login.vue`: password-only login.
- `server/api/admin/login.post.ts`: validates `NUXT_ADMIN_PASSWORD` and updates `useAdminSession` with `{ admin: true }`.
- `app/middleware/admin.ts`: redirects unauthenticated users to `/admin/login`.
- `app/layouts/admin.vue`: dashboard, products, payments, orders, conversations, WhatsApp, AI test navigation.
- `server/db/schema.ts`: products, customers, messages, orders and WhatsApp outbox; no user account table identified.
- `nuxt.config.ts`: adminPassword and sessionPassword secrets.

## Security requirements before reviewer access
1. Create an independent reviewer identity with securely hashed password, expiry, and revocation; never reuse `NUXT_ADMIN_PASSWORD`.
2. Store session role server-side/verified, not client-provided. Preserve existing admin sessions.
3. Enforce reviewer authorization in **every server API endpoint**. Client-only route hiding is insufficient.
4. Restrict reviewer to minimum read-only access required by Meta; redact WhatsApp tokens, customer phone numbers and message content unless genuinely necessary to demonstrate requested permissions.
5. Reject all reviewer POST/PATCH/PUT/DELETE operations, including WhatsApp subscription, sends, AI test, payment configuration and order updates.
6. Provide a dedicated demo/test dataset and safe, clearly labeled connection diagnostics. Never show a fake API test as a real successful integration.
7. Add rate limiting and audit logs for reviewer login; credentials delivered to Meta only through their secure reviewer instructions field.
8. Verify actual reviewer flow in staging before any production deployment; Meta may require credentials valid for a year, so expiry should be planned accordingly.

## Review evidence
- Website: https://ecommerce-wabot.vercel.app/
- Test login URL and credentials: to be created after implementation and deployment approval.
- Show actual API usage of `whatsapp_business_messaging` and `whatsapp_business_management`, and upload an end-to-end screen recording.
- Do not claim Embedded Signup / Coexistence are live until implemented and tested.

## Release guardrails
- No Neon migration or production changes without approval.
- No test passwords or tokens committed to Git.
- No deployment until owner approves.
