CREATE TABLE IF NOT EXISTS payment_accounts (
  id serial PRIMARY KEY,
  type varchar(20) NOT NULL CHECK (type IN ('bank','ewallet')),
  provider varchar(60) NOT NULL,
  account_number varchar(100) NOT NULL,
  account_name varchar(150) NOT NULL,
  active boolean NOT NULL DEFAULT false,
  created_at timestamp NOT NULL DEFAULT now()
);
-- Clearly fake sample values: never expose as active payment destinations.
INSERT INTO payment_accounts (type,provider,account_number,account_name,active)
SELECT v.type,v.provider,v.account_number,v.account_name,false
FROM (VALUES ('bank','BSI','CONTOH-REKENING','NAMA PEMILIK CONTOH'),('bank','BCA','CONTOH-REKENING','NAMA PEMILIK CONTOH'),('ewallet','DANA','CONTOH-NOMOR','NAMA PEMILIK CONTOH'),('ewallet','GoPay','CONTOH-NOMOR','NAMA PEMILIK CONTOH')) v(type,provider,account_number,account_name)
WHERE NOT EXISTS (SELECT 1 FROM payment_accounts);
