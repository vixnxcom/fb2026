import { paymentVariants } from '../../../shared/pricing.js';
import { confirmOrderPayment } from '../../../shared/orders.js';

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
});

export async function onRequestGet({ request, env }) {
  if (!env.PAYSTACK_SECRET_KEY) return json({ error: 'Online payment is not configured yet.' }, 503);
  const reference = new URL(request.url).searchParams.get('reference') ?? '';
  if (!/^[A-Za-z0-9.=_-]{1,100}$/.test(reference)) return json({ error: 'Payment reference is missing or invalid.' }, 400);

  let response;
  try {
    response = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
      headers: { Authorization: `Bearer ${env.PAYSTACK_SECRET_KEY}` },
    });
  } catch {
    return json({ error: 'Could not reach Paystack to verify this payment.' }, 502);
  }
  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.status || !result?.data) return json({ error: 'Could not verify this payment yet.' }, 502);

  const transaction = result.data;
  if (transaction.reference !== reference) return json({ error: 'The payment reference did not match.' }, 409);
  if (transaction.status !== 'success') return json({ error: 'Paystack has not confirmed this payment as successful.' }, 409);
  if (transaction.currency !== 'NGN') return json({ error: 'The payment currency did not match this order.' }, 409);

  let metadata = transaction.metadata;
  if (typeof metadata === 'string') {
    try { metadata = JSON.parse(metadata); } catch { metadata = null; }
  }
  const order = metadata?.order;
  if (order?.reference !== reference || !Array.isArray(order.items) || order.items.length === 0) {
    return json({ error: 'We could not match this payment to its order. Please contact the store with your reference.' }, 409);
  }

  let expectedKobo = 0;
  for (const item of order.items) {
    const variant = paymentVariants.find((candidate) => candidate.sku === item?.sku);
    if (!variant || !Number.isInteger(item?.quantity) || item.quantity < 1 || item.quantity > 99 || item.unitPrice !== variant.price) {
      return json({ error: 'The paid amount did not match the order details. Please contact the store with your reference.' }, 409);
    }
    expectedKobo += variant.price * item.quantity * 100;
  }
  if (transaction.amount !== expectedKobo) return json({ error: 'The paid amount did not match the order total. Please contact the store with your reference.' }, 409);
  if (!env.DB) return json({ error: 'Order tracking is not configured.' }, 503);
  const recorded = await confirmOrderPayment(env.DB, reference, transaction.amount, transaction.paid_at);
  if (!recorded) return json({ error: 'The order record or amount did not match. Please contact the store with your reference.' }, 409);
  return json({ status: 'success', reference, amount: transaction.amount, paidAt: transaction.paid_at ?? null });
}
