-- Run after 0001_atomic_checkout.sql, on staging first.
CREATE OR REPLACE FUNCTION lock_cart_customer() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND NEW.customer_id <> OLD.customer_id THEN
    RAISE EXCEPTION 'Cannot move cart items between customers';
  END IF;
  PERFORM pg_advisory_xact_lock(912345,
    CASE WHEN TG_OP = 'DELETE' THEN OLD.customer_id ELSE NEW.customer_id END);
  IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS cart_customer_lock ON cart_items;
CREATE TRIGGER cart_customer_lock BEFORE INSERT OR UPDATE OR DELETE ON cart_items
FOR EACH ROW EXECUTE FUNCTION lock_cart_customer();
