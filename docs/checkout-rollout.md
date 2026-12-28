# E-Wabot develop: atomic checkout rollout

## Current state
The checkout tool calls `checkout_customer_cart(customer_id)`. The function is defined in `server/db/migrations/0001_atomic_checkout.sql`.

**Do not deploy this branch before applying the migration to the matching database.** The function is not automatically installed by `db:push`.

## Safe rollout
1. Back up the Neon database or create a staging branch from Neon.
2. Apply `0001_atomic_checkout.sql` to the staging database using the Neon SQL editor.
3. Configure a staging Vercel preview with its own database and WhatsApp test credentials.
4. Run `pnpm install --frozen-lockfile`, `pnpm typecheck`, and `pnpm build`.
5. Test empty cart, insufficient stock, inactive product, mixed currency, a successful order, and two simultaneous checkouts of the last unit.
6. Confirm that an unsuccessful checkout creates no order and does not change stock or cart.
7. Only after passing tests, schedule a production migration and release.

## Known limitations
- No persistent WhatsApp outbox/retry queue yet; webhook duplicate handling can still suppress replies after a send failure.
- No idempotency key per checkout intent: repeat checkout with a newly filled cart creates another order.
- Checkout amounts are stored as integer minor units; the admin product catalog defaults to USD and is not yet localized to IDR.
- This SQL function does not lock cart creation/update paths against concurrent add-to-cart actions; production-hardening should coordinate all cart mutations with the same customer advisory lock.
- The code and migration have not been integration-tested against a live Neon database.

## Production protection
Do not run destructive schema pushes or seed scripts against production. Keep `main` unchanged until preview tests and explicit release approval.
