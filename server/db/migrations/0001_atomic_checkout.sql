-- Apply to a staging Neon database before testing checkout on develop.
-- The function executes as one PostgreSQL transaction, including stock updates.
CREATE OR REPLACE FUNCTION checkout_customer_cart(p_customer_id integer)
RETURNS TABLE(order_id integer, total_cents bigint, order_currency varchar(3))
LANGUAGE plpgsql
AS $$
DECLARE
  v_row record;
  v_order_id integer;
  v_total bigint := 0;
  v_currency varchar(3);
  v_count integer := 0;
BEGIN
  -- Serialize checkouts for this customer; locks release at transaction end.
  PERFORM pg_advisory_xact_lock(912345, p_customer_id);

  -- Lock product rows in a deterministic order to avoid overselling/deadlocks.
  FOR v_row IN
    SELECT c.product_id, c.quantity, p.name, p.stock, p.active,
           p.price_cents, p.currency
    FROM cart_items c
    JOIN products p ON p.id = c.product_id
    WHERE c.customer_id = p_customer_id
    ORDER BY p.id
    FOR UPDATE OF p, c
  LOOP
    IF v_row.quantity <= 0 OR NOT v_row.active OR v_row.stock < v_row.quantity THEN
      RAISE EXCEPTION 'Product % unavailable or insufficient stock', v_row.name
        USING ERRCODE = 'P0001';
    END IF;
    IF v_currency IS NOT NULL AND v_currency <> v_row.currency THEN
      RAISE EXCEPTION 'Cart contains multiple currencies' USING ERRCODE = 'P0001';
    END IF;
    v_currency := v_row.currency;
    v_total := v_total + v_row.price_cents::bigint * v_row.quantity;
    v_count := v_count + 1;
  END LOOP;

  IF v_count = 0 THEN
    RAISE EXCEPTION 'Cart is empty' USING ERRCODE = 'P0001';
  END IF;
  IF v_total < 0 OR v_total > 2147483647 THEN
    RAISE EXCEPTION 'Cart total exceeds supported range' USING ERRCODE = 'P0001';
  END IF;

  INSERT INTO orders(customer_id, total_cents, currency)
  VALUES (p_customer_id, v_total::integer, v_currency)
  RETURNING id INTO v_order_id;

  INSERT INTO order_items(order_id, product_id, quantity, price_cents)
  SELECT v_order_id, c.product_id, c.quantity, p.price_cents
  FROM cart_items c JOIN products p ON p.id = c.product_id
  WHERE c.customer_id = p_customer_id;

  UPDATE products p SET stock = p.stock - c.quantity
  FROM cart_items c
  WHERE c.customer_id = p_customer_id AND p.id = c.product_id;

  DELETE FROM cart_items WHERE customer_id = p_customer_id;
  RETURN QUERY SELECT v_order_id, v_total, v_currency;
END;
$$;
