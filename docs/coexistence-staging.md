# Coexistence staging (not activated)

Meta App Review is underway. This branch is based on main after the reviewer portal release and supersedes the older PR 12 readiness draft. Do not merge or enable onboarding during review.

- Admin-only readiness screen (no SDK launch).
- Strict origin and explicit Coexistence event parser for v4/v5 callback formats. The parser is not proof of API authorization.
- Webhook account/phone routing guard prevents cross-account replies through the existing test-number credential.
- AES-256-GCM candidate token encryption helper, bound to app/WABA/phone, tested locally. No token is currently stored or exchanged.
- No existing schema, credentials, WABA subscription, production deploy, or customer records changed.

Before launching: confirm Meta Tech Provider eligibility and current supported Embedded Signup configuration, configure allowed domain/redirect settings, implement one-time state bound to an authenticated admin, server-side exchange and independent Graph validation, durable encrypted candidate storage with migration, safe subscription/activation and rollback, per-account outbox and customer isolation. Test echo/history/state sync explicitly; never send a response to an echo. Do not sync history without owner authorization. No phone registration or migration API call should be made automatically for the existing Business app phone.

Unit tests: node --test tests/coexistence.test.mjs (Node 24).
