export async function confirmOrderPayment(database, reference, amountKobo, paidAt) {
  const order = await database.prepare('SELECT * FROM orders WHERE reference = ?').bind(reference).first();
  if (!order || Number(order.subtotal_ngn) * 100 !== Number(amountKobo)) return false;
  if (order.payment_status === 'paid') return true;
  const now = paidAt || new Date().toISOString();
  const update = await database.prepare("UPDATE orders SET payment_status = 'paid', paid_at = ?, updated_at = ? WHERE reference = ? AND payment_status != 'paid'").bind(now, new Date().toISOString(), reference).run();
  if (Number(update.meta?.changes || 0) > 0) {
    for (const item of JSON.parse(order.items_json)) {
      await database.prepare('UPDATE inventory SET stock_quantity = stock_quantity - ?, updated_at = ? WHERE sku = ? AND stock_quantity IS NOT NULL').bind(item.quantity, now, item.sku).run();
    }
  }
  return true;
}
