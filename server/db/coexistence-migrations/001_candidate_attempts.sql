-- Apply ONLY to a new, explicitly authorized Coexistence candidate database/branch.
-- Do not run against the live commerce database. No existing tables modified.
CREATE TABLE IF NOT EXISTS coexistence_signup_attempts (
  id varchar(64) PRIMARY KEY,
  browser_hash varchar(64) NOT NULL,
  status varchar(20) NOT NULL CHECK (status IN ('pending','exchanging','verified','failed')),
  expires_at timestamptz NOT NULL,
  app_id varchar(30) NOT NULL,
  waba_id varchar(30),
  phone_number_id varchar(30),
  encrypted_token text,
  token_expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (status <> 'verified' OR (waba_id IS NOT NULL AND phone_number_id IS NOT NULL AND encrypted_token IS NOT NULL))
);
