import { confirmOrderPayment } from '../../../shared/orders.js';

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
});

async function signatureFor(body, secret) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-512' }, false, ['sign']);
  const bytes = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(body)));
  return [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function sameSignature(left, right) {
  if (left.length !== right.length) return false;
  let diff = 0;
  for (let i = 0; i < left.length; i += 1) diff |= left.charCodeAt(i) ^ right.charCodeAt(i);
  return diff === 0;
}

export async function onRequestPost({ request, env }) {
  if (!env.PAYSTACK_SECRET_KEY || !env.DB) return json({ error: 'Payment webhook is not configured.' }, 503);
  const rawBody = await request.text();
  const signature = request.headers.get('x-paystack-signature') || '';
  const expectedSignature = await signatureFor(rawBody, env.PAYSTACK_SECRET_KEY);
  if (!sameSignature(signature, expectedSignature)) return json({ error: 'Webhook signature is invalid.' }, 401);

  let event;
  try { event = JSON.parse(rawBody); } catch { return json({ error: 'Webhook body is invalid.' }, 400); }
  if (event?.event !== 'charge.success') return json({ received: true });
  const transaction = event.data;
  if (transaction?.status !== 'success' || transaction.currency !== 'NGN' || typeof transaction.reference !== 'string') {
    return json({ error: 'Payment event did not match expected transaction details.' }, 400);
  }
  const recorded = await confirmOrderPayment(env.DB, transaction.reference, transaction.amount, transaction.paid_at);
  if (!recorded) return json({ error: 'The matching order was not found or amount did not match.' }, 404);
  return json({ received: true });
}
