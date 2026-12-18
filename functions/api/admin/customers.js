import { json, requireAdmin } from '../../../shared/admin.js';

export async function onRequestGet({ request, env }) {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;
  const rows = await env.DB.prepare(`
    SELECT customer_phone AS phone, MAX(customer_name) AS name, MAX(customer_email) AS email,
      COUNT(*) AS orders_count,
      COALESCE(SUM(CASE WHEN payment_status = 'paid' THEN subtotal_ngn + delivery_fee_ngn ELSE 0 END), 0) AS lifetime_paid_ngn,
      MAX(created_at) AS last_order_at
    FROM orders GROUP BY customer_phone ORDER BY last_order_at DESC LIMIT 500
  `).all();
  return json({ customers: rows.results || [] });
}
