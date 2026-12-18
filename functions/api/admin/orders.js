import { paymentVariants } from '../../../shared/pricing.js';
import { cleanText, json, parseJson, requireAdmin, validateSameOrigin } from '../../../shared/admin.js';

const validPayment = new Set(['pending', 'paid', 'failed']);
const validDelivery = new Set(['pending', 'processing', 'shipped', 'delivered', 'cancelled']);
const normalizeOrder = (row) => ({ ...row, items: JSON.parse(row.items_json), total_ngn: row.subtotal_ngn + row.delivery_fee_ngn });

export async function onRequestGet({ request, env }) {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;
  const rows = await env.DB.prepare('SELECT * FROM orders ORDER BY created_at DESC LIMIT 300').all();
  return json({ orders: (rows.results || []).map(normalizeOrder) });
}

export async function onRequestPost({ request, env }) {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;
  if (!validateSameOrigin(request)) return json({ error: 'Request origin was not accepted.' }, 403);
  const body = await parseJson(request);
  if (!body) return json({ error: 'Invalid order details.' }, 400);
  const customer = {
    name: cleanText(body.customer?.name, 120), email: cleanText(body.customer?.email, 254).toLowerCase(),
    phone: cleanText(body.customer?.phone, 40), address: cleanText(body.customer?.address, 300),
    city: cleanText(body.customer?.city, 100), state: cleanText(body.customer?.state, 100),
  };
  if (!customer.name || !customer.phone || !customer.address || !customer.city || !customer.state) return json({ error: 'Add the customer name, phone and complete delivery address.' }, 400);
  if (customer.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) return json({ error: 'Enter a valid customer email.' }, 400);
  if (!Array.isArray(body.items) || body.items.length < 1 || body.items.length > 20) return json({ error: 'Add at least one item.' }, 400);
  const items = [];
  let subtotal = 0;
  for (const line of body.items) {
    const product = paymentVariants.find((item) => item.sku === line?.sku);
    const quantity = Number(line?.quantity);
    if (!product || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) return json({ error: 'An item or quantity is invalid.' }, 400);
    items.push({ sku: product.sku, capacity: product.capacity, quantity, unitPrice: product.price });
    subtotal += product.price * quantity;
  }
  const deliveryFee = Number(body.deliveryFee ?? 0);
  const paymentStatus = body.paymentStatus || 'pending';
  const deliveryStatus = body.deliveryStatus || 'pending';
  if (!Number.isInteger(deliveryFee) || deliveryFee < 0 || deliveryFee > 1000000) return json({ error: 'Enter a valid delivery fee.' }, 400);
  if (!validPayment.has(paymentStatus) || !validDelivery.has(deliveryStatus)) return json({ error: 'Choose valid payment and delivery statuses.' }, 400);
  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  const reference = `WA-${id.slice(0, 8).toUpperCase()}`;
  await env.DB.prepare(`
    INSERT INTO orders (id, reference, customer_name, customer_email, customer_phone, delivery_address, delivery_city, delivery_state, items_json, subtotal_ngn, delivery_fee_ngn, payment_method, payment_status, delivery_status, notes, paid_at, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'whatsapp', ?, ?, ?, ?, ?, ?)
  `).bind(id, reference, customer.name, customer.email, customer.phone, customer.address, customer.city, customer.state, JSON.stringify(items), subtotal, deliveryFee, paymentStatus, deliveryStatus, cleanText(body.notes, 500), paymentStatus === 'paid' ? now : null, now, now).run();
  if (paymentStatus === 'paid') {
    for (const item of items) await env.DB.prepare('UPDATE inventory SET stock_quantity = stock_quantity - ?, updated_at = ? WHERE sku = ? AND stock_quantity IS NOT NULL').bind(item.quantity, now, item.sku).run();
  }
  const row = await env.DB.prepare('SELECT * FROM orders WHERE id = ?').bind(id).first();
  return json({ order: normalizeOrder(row) }, 201);
}
