import { paymentVariants } from '../../../shared/pricing.js';

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
});

const clean = (value, maxLength = 180) => typeof value === 'string' ? value.trim().slice(0, maxLength) : '';

export async function onRequestPost({ request, env }) {
  if (!env.PAYSTACK_SECRET_KEY) {
    return json({ error: 'Online payment is not configured yet. Please choose WhatsApp ordering.' }, 503);
  }
  if (!env.DB) return json({ error: 'Order tracking is not configured. Connect the admin database before accepting payments.' }, 503);

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Invalid checkout request.' }, 400);
  }

  const email = clean(body?.email, 254).toLowerCase();
  const customer = {
    name: clean(body?.customer?.name, 120),
    phone: clean(body?.customer?.phone, 40),
    address: clean(body?.customer?.address, 300),
    city: clean(body?.customer?.city, 100),
    state: clean(body?.customer?.state, 100),
    notes: clean(body?.customer?.notes, 300),
  };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: 'Enter a valid email address.' }, 400);
  if (Object.entries(customer).some(([key, value]) => key !== 'notes' && !value)) {
    return json({ error: 'Complete your name, phone, and delivery address before paying.' }, 400);
  }
  if (!Array.isArray(body?.items) || body.items.length < 1 || body.items.length > 20) {
    return json({ error: 'Your cart is empty or invalid.' }, 400);
  }

  const orderItems = [];
  let amountNaira = 0;
  for (const item of body.items) {
    const variant = paymentVariants.find((candidate) => candidate.sku === item?.sku);
    const quantity = Number(item?.quantity);
    if (!variant || !variant.inStock || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      return json({ error: 'The cart contains an unavailable item. Please refresh your cart.' }, 400);
    }
    const stock = await env.DB.prepare('SELECT stock_quantity FROM inventory WHERE sku = ?').bind(variant.sku).first();
    if (stock?.stock_quantity != null && stock.stock_quantity < quantity) return json({ error: `${variant.capacity} is currently out of stock.` }, 409);
    amountNaira += variant.price * quantity;
    orderItems.push({ sku: variant.sku, capacity: variant.capacity, quantity, unitPrice: variant.price });
  }

  const reference = `FB-${crypto.randomUUID().replaceAll('-', '')}`;
  const metadata = {
    order: { reference, customer, items: orderItems, amountNaira },
    custom_fields: [
      { display_name: 'Order reference', variable_name: 'order_reference', value: reference },
      { display_name: 'Customer name', variable_name: 'customer_name', value: customer.name },
      { display_name: 'Phone number', variable_name: 'phone_number', value: customer.phone },
      { display_name: 'Delivery address', variable_name: 'delivery_address', value: `${customer.address}, ${customer.city}, ${customer.state}` },
      { display_name: 'Items', variable_name: 'order_items', value: orderItems.map((item) => `${item.quantity} x ${item.capacity}`).join(', ') },
    ],
  };

  let response;
  try {
    response = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.PAYSTACK_SECRET_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        amount: String(amountNaira * 100),
        currency: 'NGN',
        reference,
        callback_url: new URL('/payment/complete', request.url).toString(),
        metadata: JSON.stringify(metadata),
      }),
    });
  } catch {
    return json({ error: 'Could not reach Paystack. Please try again or choose WhatsApp ordering.' }, 502);
  }

  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.status || !result?.data?.authorization_url) {
    return json({ error: 'Paystack could not start checkout. Please try again or choose WhatsApp ordering.' }, 502);
  }

  const now = new Date().toISOString();
  try {
    await env.DB.prepare(`
      INSERT INTO orders (id, reference, customer_name, customer_email, customer_phone, delivery_address, delivery_city, delivery_state, items_json, subtotal_ngn, delivery_fee_ngn, payment_method, payment_status, delivery_status, notes, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 'paystack', 'pending', 'pending', ?, ?, ?)
    `).bind(reference, reference, customer.name, email, customer.phone, customer.address, customer.city, customer.state, JSON.stringify(orderItems), amountNaira, customer.notes, now, now).run();
  } catch {
    return json({ error: 'Could not save your order. Please contact the store before retrying payment.' }, 503);
  }

  return json({ authorizationUrl: result.data.authorization_url, reference });
}
