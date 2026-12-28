# WhatsApp outbox migration

Before deploying the outbox feature, apply 001_whatsapp_outbox.sql on an isolated database branch; verify the schema and then apply to the production database with approval. Older code remains compatible. No existing rows are changed.

Initial delivery is synchronous; manual retry in Conversations is allowed only for queued or explicitly rejected messages, maximum three attempts and within 23 hours of the triggering customer message. Unknown/sending messages require investigation and are never blindly retried. Accepted means Meta acknowledged the request, not delivery to the handset. Inbound AI failure before persisting an outbox is outside this retry mechanism. No automatic background worker is installed.
