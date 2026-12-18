import { useEffect, useMemo, useState } from 'react';
import { ClipboardList, Boxes, CircleDollarSign, PackageCheck, Plus, Search, ShieldCheck, Truck, LogOut, Users } from 'lucide-react';
import { naira } from '../catalog';
import { paymentVariants } from '../../shared/pricing.js';
import { useTitle } from '../lib';

const paymentChoices = ['pending', 'paid', 'failed'];
const deliveryChoices = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
const blankOrder = () => ({ name: '', email: '', phone: '', address: '', city: '', state: '', deliveryFee: 0, paymentStatus: 'pending', deliveryStatus: 'pending', notes: '', items: [{ sku: paymentVariants[0].sku, quantity: 1 }] });

async function api(url, options = {}) {
  const response = await fetch(url, { credentials: 'same-origin', ...options, headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers } });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || 'The admin request failed.');
  return result;
}

export default function Admin() {
  useTitle('Admin');
  const [ready, setReady] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [summary, setSummary] = useState({});
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [showCreate, setShowCreate] = useState(false);
  const [draft, setDraft] = useState(blankOrder);
  const [saving, setSaving] = useState('');

  const loadData = async () => {
    const [summaryData, orderData, inventoryData, customerData] = await Promise.all([
      api('/api/admin/summary'), api('/api/admin/orders'), api('/api/admin/inventory'), api('/api/admin/customers'),
    ]);
    setSummary(summaryData);
    setOrders(orderData.orders);
    setInventory(inventoryData.inventory);
    setCustomers(customerData.customers);
  };

  useEffect(() => {
    api('/api/admin/session').then((result) => setAuthenticated(result.authenticated)).catch((issue) => setError(issue.message)).finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (authenticated) loadData().catch((issue) => setError(issue.message));
  }, [authenticated]);

  const visibleOrders = useMemo(() => orders.filter((order) => {
    const matchesFilter = filter === 'all' || order.payment_status === filter || order.delivery_status === filter;
    const text = `${order.reference} ${order.customer_name} ${order.customer_phone} ${order.customer_email}`.toLowerCase();
    return matchesFilter && text.includes(query.toLowerCase());
  }), [orders, filter, query]);

  const login = async (event) => {
    event.preventDefault(); setLoading(true); setError('');
    try { await api('/api/admin/session', { method: 'POST', body: JSON.stringify({ password }) }); setPassword(''); setAuthenticated(true); }
    catch (issue) { setError(issue.message); }
    finally { setLoading(false); }
  };

  const logout = async () => {
    await api('/api/admin/session', { method: 'DELETE' }).catch(() => {});
    setAuthenticated(false); setOrders([]); setCustomers([]); setInventory([]); setSummary({});
  };

  const createOrder = async (event) => {
    event.preventDefault(); setSaving('create'); setError('');
    try {
      await api('/api/admin/orders', { method: 'POST', body: JSON.stringify({
        customer: { name: draft.name, email: draft.email, phone: draft.phone, address: draft.address, city: draft.city, state: draft.state },
        deliveryFee: Number(draft.deliveryFee), paymentStatus: draft.paymentStatus, deliveryStatus: draft.deliveryStatus, notes: draft.notes,
        items: draft.items.map((item) => ({ sku: item.sku, quantity: Number(item.quantity) })),
      }) });
      setShowCreate(false); setDraft(blankOrder()); await loadData();
    } catch (issue) { setError(issue.message); }
    finally { setSaving(''); }
  };

  const updateOrder = async (order, key, value) => {
    const updated = { ...order, [key]: value };
    setSaving(order.id); setError('');
    try {
      const result = await api(`/api/admin/orders/${encodeURIComponent(order.id)}`, { method: 'PATCH', body: JSON.stringify({ paymentStatus: updated.payment_status, deliveryStatus: updated.delivery_status, notes: updated.notes }) });
      setOrders((items) => items.map((item) => item.id === order.id ? result.order : item));
      await loadData();
    } catch (issue) { setError(issue.message); }
    finally { setSaving(''); }
  };

  const saveInventory = async (item) => {
    setSaving(item.sku); setError('');
    try {
      await api('/api/admin/inventory', { method: 'PATCH', body: JSON.stringify({ sku: item.sku, stockQuantity: Number(item.stock_quantity), reorderLevel: Number(item.reorder_level) }) });
      await loadData();
    } catch (issue) { setError(issue.message); }
    finally { setSaving(''); }
  };

  if (!ready) return <div className="wrap py-20 text-center">Loading admin…</div>;
  if (!authenticated) return (
    <div className="wrap grid min-h-[60vh] place-items-center py-12">
      <form onSubmit={login} className="card w-full max-w-md space-y-4 shadow-sm">
        <div className="grid size-12 place-items-center rounded-2xl bg-forest text-cream"><ShieldCheck size={24} /></div>
        <h1 className="h1">Store admin</h1><p className="text-sm text-ink/65">Sign in to manage orders, payments and inventory.</p>
        <label className="block text-sm font-bold">Admin password<input autoComplete="current-password" type="password" required className="field" value={password} onChange={(event) => setPassword(event.target.value)} /></label>
        {error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
        <button className="btn-primary w-full" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </div>
  );

  const cards = [
    { label: 'Paid sales', value: naira(Number(summary.sales_ngn || 0)), icon: CircleDollarSign, note: 'Verified and recorded' },
    { label: 'Orders', value: summary.orders_total || 0, icon: ClipboardList, note: `${summary.orders_open || 0} open` },
    { label: 'Payments pending', value: summary.payments_pending || 0, icon: CircleDollarSign, note: 'Awaiting payment' },
    { label: 'Delivered', value: summary.orders_delivered || 0, icon: PackageCheck, note: 'Completed deliveries' },
    { label: 'Customers', value: summary.customers_total || 0, icon: Users, note: 'Unique phone numbers' },
    { label: 'Units in stock', value: summary.units_in_stock || 0, icon: Boxes, note: `${summary.items_low || 0} low stock` },
  ];

  return (
    <div className="wrap max-w-7xl py-8 sm:py-12">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div><p className="text-sm font-bold uppercase tracking-widest text-magenta">FloffyBonny</p><h1 className="h1 mt-2">Admin dashboard</h1><p className="mt-2 text-sm text-ink/60">Manage customer orders, payments, delivery and stock.</p></div>
        <button type="button" onClick={logout} className="btn-outline"><LogOut size={17} /> Sign out</button>
      </div>

      {error && <p role="alert" className="mt-5 rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}

      <section className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {cards.map(({ label, value, icon: Icon, note }) => <article key={label} className="card"><div className="flex items-center justify-between text-ink/55"><span className="text-sm font-bold">{label}</span><Icon size={19} /></div><p className="mt-4 text-2xl font-extrabold">{value}</p><p className="mt-1 text-xs text-ink/50">{note}</p></article>)}
      </section>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-b border-forest/10">
        <div className="flex flex-wrap gap-2"><button className={`px-4 py-3 text-sm font-bold ${tab === 'orders' ? 'border-b-2 border-magenta text-forest' : 'text-ink/55'}`} onClick={() => setTab('orders')}><ClipboardList className="mr-2 inline" size={17} />Orders</button><button className={`px-4 py-3 text-sm font-bold ${tab === 'customers' ? 'border-b-2 border-magenta text-forest' : 'text-ink/55'}`} onClick={() => setTab('customers')}><Users className="mr-2 inline" size={17} />Customers</button><button className={`px-4 py-3 text-sm font-bold ${tab === 'inventory' ? 'border-b-2 border-magenta text-forest' : 'text-ink/55'}`} onClick={() => setTab('inventory')}><Boxes className="mr-2 inline" size={17} />Inventory</button></div>
        {tab === 'orders' && <button className="btn-primary mb-2" onClick={() => setShowCreate((value) => !value)}><Plus size={17} /> Add WhatsApp order</button>}
      </div>

      {tab === 'orders' && <>
        {showCreate && <form onSubmit={createOrder} className="card mt-5 space-y-4 border border-forest/10">
          <div><h2 className="h2">Record a WhatsApp order</h2><p className="mt-1 text-sm text-ink/60">Add the order after confirming it with the customer.</p></div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[['name', 'Customer name'], ['phone', 'Phone'], ['email', 'Email (optional)'], ['address', 'Delivery address'], ['city', 'City'], ['state', 'State']].map(([key, label]) => <label key={key} className="text-sm font-bold">{label}<input className="field" required={key !== 'email'} type={key === 'email' ? 'email' : 'text'} value={draft[key]} onChange={(event) => setDraft((old) => ({ ...old, [key]: event.target.value }))} /></label>)}
          </div>
          <div className="space-y-2">{draft.items.map((item, index) => <div key={index} className="grid gap-2 sm:grid-cols-[1fr_140px_auto]">
            <label className="text-sm font-bold">Product<select className="field" value={item.sku} onChange={(event) => setDraft((old) => ({ ...old, items: old.items.map((line, i) => i === index ? { ...line, sku: event.target.value } : line) }))}>{paymentVariants.map((product) => <option key={product.sku} value={product.sku}>{product.capacity} — {naira(product.price)}</option>)}</select></label>
            <label className="text-sm font-bold">Quantity<input className="field" type="number" min="1" max="99" required value={item.quantity} onChange={(event) => setDraft((old) => ({ ...old, items: old.items.map((line, i) => i === index ? { ...line, quantity: event.target.value } : line) }))} /></label>
            {index > 0 && <button type="button" className="btn-outline self-end" onClick={() => setDraft((old) => ({ ...old, items: old.items.filter((_, i) => i !== index) }))}>Remove</button>}
          </div>)}<button type="button" className="text-sm font-bold text-forest underline" onClick={() => setDraft((old) => ({ ...old, items: [...old.items, { sku: paymentVariants[0].sku, quantity: 1 }] }))}>Add another item</button></div>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="text-sm font-bold">Delivery fee (₦)<input className="field" type="number" min="0" value={draft.deliveryFee} onChange={(event) => setDraft((old) => ({ ...old, deliveryFee: event.target.value }))} /></label>
            <label className="text-sm font-bold">Payment status<select className="field" value={draft.paymentStatus} onChange={(event) => setDraft((old) => ({ ...old, paymentStatus: event.target.value }))}>{paymentChoices.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
            <label className="text-sm font-bold">Delivery status<select className="field" value={draft.deliveryStatus} onChange={(event) => setDraft((old) => ({ ...old, deliveryStatus: event.target.value }))}>{deliveryChoices.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
          </div>
          <label className="block text-sm font-bold">Order notes<textarea className="field min-h-20 py-3" maxLength="500" value={draft.notes} onChange={(event) => setDraft((old) => ({ ...old, notes: event.target.value }))} /></label>
          <div className="flex flex-wrap gap-3"><button className="btn-primary" disabled={saving === 'create'}>{saving === 'create' ? 'Saving…' : 'Save order'}</button><button className="btn-outline" type="button" onClick={() => setShowCreate(false)}>Cancel</button></div>
        </form>}

        <div className="mt-5 flex flex-wrap gap-3">
          <label className="relative min-w-56 flex-1"><Search className="absolute top-4 left-3 text-ink/40" size={17} /><input aria-label="Search orders" className="field pl-10" placeholder="Search customer or order" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
          <select className="field mt-1 w-auto min-w-40" aria-label="Filter orders" value={filter} onChange={(event) => setFilter(event.target.value)}><option value="all">All orders</option>{['pending', 'paid', 'failed', 'processing', 'shipped', 'delivered'].map((value) => <option key={value}>{value}</option>)}</select>
        </div>
        <div className="card mt-4 overflow-x-auto p-0"><table className="w-full min-w-[920px] border-collapse text-left text-sm"><thead className="bg-forest/5 text-xs uppercase tracking-wide text-ink/60"><tr>{['Order / customer', 'Items', 'Amount', 'Payment', 'Delivery', 'Date'].map((title) => <th key={title} className="px-4 py-3">{title}</th>)}</tr></thead><tbody>
          {visibleOrders.map((order) => <tr key={order.id} className="border-t border-forest/10 align-top"><td className="px-4 py-4"><p className="font-extrabold">{order.reference}</p><p className="mt-1">{order.customer_name}</p><p className="text-xs text-ink/55">{order.customer_phone}</p>{order.customer_email && <p className="text-xs text-ink/55">{order.customer_email}</p>}<p className="mt-1 max-w-56 text-xs text-ink/55">{order.delivery_address}, {order.delivery_city}, {order.delivery_state}</p></td><td className="px-4 py-4">{order.items.map((item) => <p key={item.sku}>{item.quantity} × {item.capacity}</p>)}<p className="mt-1 text-xs text-ink/50 capitalize">{order.payment_method}</p></td><td className="px-4 py-4 font-bold">{naira(order.total_ngn)}<p className="text-xs font-normal text-ink/50">Delivery {naira(order.delivery_fee_ngn)}</p></td><td className="px-4 py-4"><select className="rounded-lg border p-2 capitalize" aria-label={`Payment status for ${order.reference}`} value={order.payment_status} disabled={saving === order.id} onChange={(event) => updateOrder(order, 'payment_status', event.target.value)}>{paymentChoices.map((value) => <option key={value}>{value}</option>)}</select></td><td className="px-4 py-4"><select className="rounded-lg border p-2 capitalize" aria-label={`Delivery status for ${order.reference}`} value={order.delivery_status} disabled={saving === order.id} onChange={(event) => updateOrder(order, 'delivery_status', event.target.value)}>{deliveryChoices.map((value) => <option key={value}>{value}</option>)}</select></td><td className="whitespace-nowrap px-4 py-4 text-xs">{new Date(order.created_at).toLocaleString()}</td></tr>)}
          {!visibleOrders.length && <tr><td colSpan="6" className="px-4 py-12 text-center text-ink/55">No matching orders yet.</td></tr>}
        </tbody></table></div>
      </>}

      {tab === 'inventory' && <div className="card mt-5 overflow-x-auto p-0"><table className="w-full min-w-[680px] text-left text-sm"><thead className="bg-forest/5 text-xs uppercase tracking-wide text-ink/60"><tr>{['Item', 'Available units', 'Low stock alert', 'Status', ''].map((title) => <th key={title} className="px-4 py-3">{title}</th>)}</tr></thead><tbody>
        {inventory.map((item) => <tr key={item.sku} className="border-t border-forest/10"><td className="px-4 py-4"><p className="font-extrabold">4-in-1 OTG Flash Drive</p><p className="text-xs text-ink/55">{item.capacity} · {item.sku}</p></td><td className="px-4 py-4"><input className="w-28 rounded-lg border px-3 py-2" type="number" min="0" value={item.stock_quantity ?? ''} placeholder="Set count" aria-label={`${item.capacity} stock quantity`} onChange={(event) => setInventory((all) => all.map((row) => row.sku === item.sku ? { ...row, stock_quantity: event.target.value } : row))} /></td><td className="px-4 py-4"><input className="w-24 rounded-lg border px-3 py-2" type="number" min="0" value={item.reorder_level} aria-label={`${item.capacity} low stock threshold`} onChange={(event) => setInventory((all) => all.map((row) => row.sku === item.sku ? { ...row, reorder_level: event.target.value } : row))} /></td><td className="px-4 py-4">{item.stock_quantity == null ? <span className="text-ink/50">Not counted</span> : Number(item.stock_quantity) <= Number(item.reorder_level) ? <span className="font-bold text-rose-700">Low stock</span> : <span className="font-bold text-emerald-700">In stock</span>}</td><td className="px-4 py-4"><button className="btn-outline min-h-10 px-4" disabled={saving === item.sku || item.stock_quantity === '' || item.stock_quantity == null} onClick={() => saveInventory(item)}>{saving === item.sku ? 'Saving…' : 'Save'}</button></td></tr>)}
      </tbody></table></div>}
      {tab === 'customers' && <div className="card mt-5 overflow-x-auto p-0"><table className="w-full min-w-[720px] text-left text-sm"><thead className="bg-forest/5 text-xs uppercase tracking-wide text-ink/60"><tr>{['Customer', 'Phone', 'Email', 'Orders', 'Paid total', 'Last order'].map((title) => <th key={title} className="px-4 py-3">{title}</th>)}</tr></thead><tbody>{customers.map((customer) => <tr key={customer.phone} className="border-t border-forest/10"><td className="px-4 py-4 font-bold">{customer.name}</td><td className="px-4 py-4">{customer.phone}</td><td className="px-4 py-4">{customer.email || '—'}</td><td className="px-4 py-4">{customer.orders_count}</td><td className="px-4 py-4 font-bold">{naira(customer.lifetime_paid_ngn)}</td><td className="whitespace-nowrap px-4 py-4 text-xs">{new Date(customer.last_order_at).toLocaleString()}</td></tr>)}{!customers.length && <tr><td colSpan="6" className="px-4 py-12 text-center text-ink/55">Customer records appear when orders are added.</td></tr>}</tbody></table></div>}
      <p className="mt-4 text-xs text-ink/45"><Truck className="mr-1 inline" size={14} /> Paid sales count only orders marked paid. Inventory counts are initialized as not counted until you enter them.</p>
    </div>
  );
}
