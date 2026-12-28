CREATE TABLE IF NOT EXISTS whatsapp_outbox (
  id serial PRIMARY KEY,
  inbound_id integer NOT NULL REFERENCES messages(id),
  customer_id integer NOT NULL REFERENCES customers(id),
  position integer NOT NULL,
  payload jsonb NOT NULL,
  status varchar(20) NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','sending','accepted','failed','unknown')),
  attempts integer NOT NULL DEFAULT 0,
  graph_message_id text,
  error_code integer,
  retry_until timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (inbound_id,position)
);
CREATE INDEX IF NOT EXISTS whatsapp_outbox_customer_idx ON whatsapp_outbox (customer_id,id);
