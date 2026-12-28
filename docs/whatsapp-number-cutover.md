# Single-number cutover (Cloud API)
This hotfix is independent of the Coexistence PR. It does not modify database tables or customer rows.
- Verify the candidate through the admin read-only connection check before changing environment variables. No token is returned.
- Deploy routing safety with the old environment first. Do not subscribe the new WABA while the old unfiltered webhook is live.
- Once candidate token/app/scopes/WABA/phone all pass, update production NUXT_WHATSAPP_BUSINESS_ACCOUNT_ID and NUXT_WHATSAPP_PHONE_NUMBER_ID together before redeploy; keep the valid existing token unless candidate check fails. Preserve app secret and verify token. Verify new deployment and connect WABA in dashboard.
- All new outbox jobs are tagged by WABA and phone within existing JSON payload. Untagged or mismatched jobs cannot send/retry; existing rows remain visible. This intentionally blocks legacy retries rather than guessing their sender.
- Same-store customers, history, carts, orders and catalog remain shared by existing customer identity. This is a single-active-number cutover, not multi-tenant isolation.
- Keep test WABA assets available for App Review. If rollback is needed, restore the prior IDs and deploy the protected build; avoid rolling back to the unfiltered webhook while both WABAs are subscribed.
- Verify inbound real-number message and outbound reply on a test recipient, not on an unsolicited customer. No automatic unsubscribe or existing message deletion.
