CREATE TABLE IF NOT EXISTS order_notifications (
 id serial PRIMARY KEY,
 order_id integer NOT NULL REFERENCES orders(id),
 status varchar(20) NOT NULL,
 delivery_status varchar(24) NOT NULL DEFAULT 'pending',
 graph_message_id text,
 error_code text,
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE (order_id, status)
);
