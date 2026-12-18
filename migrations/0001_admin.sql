CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  reference TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL DEFAULT '',
  customer_phone TEXT NOT NULL,
  delivery_address TEXT NOT NULL,
  delivery_city TEXT NOT NULL,
  delivery_state TEXT NOT NULL,
  items_json TEXT NOT NULL,
  subtotal_ngn INTEGER NOT NULL CHECK (subtotal_ngn >= 0),
  delivery_fee_ngn INTEGER NOT NULL DEFAULT 0 CHECK (delivery_fee_ngn >= 0),
  payment_method TEXT NOT NULL CHECK (payment_method IN ('paystack', 'whatsapp')),
  payment_status TEXT NOT NULL CHECK (payment_status IN ('pending', 'paid', 'failed')),
  delivery_status TEXT NOT NULL CHECK (delivery_status IN ('pending', 'processing', 'shipped', 'delivered', 'cancelled')),
  notes TEXT NOT NULL DEFAULT '',
  paid_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS orders_created_at_idx ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS orders_payment_status_idx ON orders(payment_status);
CREATE INDEX IF NOT EXISTS orders_delivery_status_idx ON orders(delivery_status);
CREATE INDEX IF NOT EXISTS orders_customer_phone_idx ON orders(customer_phone);

CREATE TABLE IF NOT EXISTS inventory (
  sku TEXT PRIMARY KEY,
  capacity TEXT NOT NULL,
  stock_quantity INTEGER CHECK (stock_quantity IS NULL OR stock_quantity >= 0),
  reorder_level INTEGER NOT NULL DEFAULT 5 CHECK (reorder_level >= 0),
  updated_at TEXT NOT NULL
);

INSERT OR IGNORE INTO inventory (sku, capacity, stock_quantity, reorder_level, updated_at) VALUES
  ('OTG-4IN1-256', '256GB', NULL, 5, CURRENT_TIMESTAMP),
  ('OTG-4IN1-1TB', '1TB', NULL, 5, CURRENT_TIMESTAMP),
  ('OTG-4IN1-2TB', '2TB', NULL, 5, CURRENT_TIMESTAMP);
