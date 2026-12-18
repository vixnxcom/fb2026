import { json, requireAdmin } from '../../../shared/admin.js';

export async function onRequestGet({ request, env }) {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;
  const totals = await env.DB.prepare(`
    SELECT COUNT(*) AS orders_total,
      COUNT(DISTINCT customer_phone) AS customers_total,
      COALESCE(SUM(CASE WHEN payment_status = 'paid' THEN subtotal_ngn + delivery_fee_ngn ELSE 0 END), 0) AS sales_ngn,
      SUM(CASE WHEN payment_status = 'pending' THEN 1 ELSE 0 END) AS payments_pending,
      SUM(CASE WHEN delivery_status = 'delivered' THEN 1 ELSE 0 END) AS orders_delivered,
      SUM(CASE WHEN delivery_status NOT IN ('delivered', 'cancelled') THEN 1 ELSE 0 END) AS orders_open
    FROM orders
  `).first();
  const stock = await env.DB.prepare(`
    SELECT COUNT(*) AS items_tracked,
      COALESCE(SUM(COALESCE(stock_quantity, 0)), 0) AS units_in_stock,
      SUM(CASE WHEN stock_quantity IS NULL THEN 1 ELSE 0 END) AS items_not_counted,
      SUM(CASE WHEN stock_quantity IS NOT NULL AND stock_quantity <= reorder_level THEN 1 ELSE 0 END) AS items_low
    FROM inventory
  `).first();
  return json({ ...totals, ...stock });
}
