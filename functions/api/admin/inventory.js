import { paymentVariants } from '../../../shared/pricing.js';
import { json, parseJson, requireAdmin, validateSameOrigin } from '../../../shared/admin.js';

export async function onRequestGet({ request, env }) {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;
  const rows = await env.DB.prepare('SELECT * FROM inventory ORDER BY capacity').all();
  return json({ inventory: (rows.results || []).map((row) => ({ ...row, stock_quantity: row.stock_quantity == null ? null : Number(row.stock_quantity) })) });
}

export async function onRequestPatch({ request, env }) {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;
  if (!validateSameOrigin(request)) return json({ error: 'Request origin was not accepted.' }, 403);
  const body = await parseJson(request);
  const product = paymentVariants.find((item) => item.sku === body?.sku);
  const stock = Number(body?.stockQuantity);
  const reorderLevel = Number(body?.reorderLevel);
  if (!product || !Number.isInteger(stock) || stock < 0 || stock > 100000 || !Number.isInteger(reorderLevel) || reorderLevel < 0 || reorderLevel > 100000) return json({ error: 'Enter valid stock and low-stock threshold values.' }, 400);
  await env.DB.prepare(`
    INSERT INTO inventory (sku, capacity, stock_quantity, reorder_level, updated_at) VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(sku) DO UPDATE SET stock_quantity = excluded.stock_quantity, reorder_level = excluded.reorder_level, updated_at = excluded.updated_at
  `).bind(product.sku, product.capacity, stock, reorderLevel, new Date().toISOString()).run();
  const row = await env.DB.prepare('SELECT * FROM inventory WHERE sku = ?').bind(product.sku).first();
  return json({ item: row });
}
