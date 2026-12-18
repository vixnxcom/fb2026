import { json, parseJson, requireAdmin, validateSameOrigin } from '../../../../shared/admin.js';

const payments = new Set(['pending', 'paid', 'failed']);
const deliveries = new Set(['pending', 'processing', 'shipped', 'delivered', 'cancelled']);

export async function onRequestPatch({ request, env }) {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;
  if (!validateSameOrigin(request)) return json({ error: 'Request origin was not accepted.' }, 403);
  const id = decodeURIComponent(new URL(request.url).pathname.split('/').pop() || '');
  const body = await parseJson(request);
  if (!id || !body || !payments.has(body.paymentStatus) || !deliveries.has(body.deliveryStatus)) return json({ error: 'Choose valid payment and delivery statuses.' }, 400);
  const existing = await env.DB.prepare('SELECT * FROM orders WHERE id = ?').bind(id).first();
  if (!existing) return json({ error: 'Order was not found.' }, 404);
  const now = new Date().toISOString();
  await env.DB.prepare(`
    UPDATE orders SET payment_status = ?, delivery_status = ?, notes = ?,
      paid_at = CASE WHEN ? = 'paid' THEN COALESCE(paid_at, ?) ELSE NULL END,
      updated_at = ? WHERE id = ?
  `).bind(body.paymentStatus, body.deliveryStatus, typeof body.notes === 'string' ? body.notes.trim().slice(0, 500) : existing.notes, body.paymentStatus, now, now, id).run();
  if (existing.payment_status !== 'paid' && body.paymentStatus === 'paid') {
    for (const item of JSON.parse(existing.items_json)) await env.DB.prepare('UPDATE inventory SET stock_quantity = stock_quantity - ?, updated_at = ? WHERE sku = ? AND stock_quantity IS NOT NULL').bind(item.quantity, now, item.sku).run();
  }
  const order = await env.DB.prepare('SELECT * FROM orders WHERE id = ?').bind(id).first();
  return json({ order: { ...order, items: JSON.parse(order.items_json), total_ngn: order.subtotal_ngn + order.delivery_fee_ngn } });
}
