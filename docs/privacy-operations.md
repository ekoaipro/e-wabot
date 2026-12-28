# Public policy pages and privacy requests

Public, unauthenticated pages: /privacy, /terms, /data-deletion.
Operator: PT. Citra Eka Media. Contact: elamteh@gmail.com.
For Meta App Settings, use /privacy as the privacy policy URL and /data-deletion as the **data deletion instructions URL**, not as a signed deletion callback.

## Manual deletion request workflow
1. Receive the request at the published email. Verify the requester controls the WhatsApp account through a safe verification flow; never ask for WhatsApp OTPs or passwords.
2. Identify the matching customer ID internally; do not disclose unrelated customer data.
3. Confirm the requested scope and whether any order or other record must be retained for an applicable legitimate reason. Review any known provider-side records separately.
4. Stop processing pending responses for the verified subject. In an approved, reviewed database transaction, remove subject-specific whatsapp_outbox records before referenced messages, cart_items, and other applicable records. If orders need deletion, remove referencing order_items before orders. Only remove the customer after dependent records are resolved. If order retention is required, assess de-identification or restricted retention. Never delete other customers or product catalog data. Do not execute a deletion without verifying scope and authorization.
5. Account for backups and processor-side retention. Confirm outcome, limitations, and any retained data to the verified requester. Record a minimal request audit trail.

No automated deletion callback, automatic retention schedule, or dashboard deletion UI is implemented here. Do not claim otherwise. Review published policies regularly against actual operational practices and applicable requirements.
