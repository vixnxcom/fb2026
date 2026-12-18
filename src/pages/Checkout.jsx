import { useState } from 'react';
import { Link } from 'react-router-dom';
import { findSku, naira } from '../catalog';
import { useCart } from '../cart';
import { config } from '../config';
import { waLink, useTitle } from '../lib';

const states = ['Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno', 'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT (Abuja)', 'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara'];

export default function Checkout() {
  useTitle('Checkout');
  const { lines, total, unpriced, clear } = useCart();
  const [whatsappLink, setWhatsappLink] = useState('');
  const [paymentError, setPaymentError] = useState('');
  const [paying, setPaying] = useState(false);

  if (whatsappLink) {
    return (
      <div className="wrap max-w-xl py-16 text-center">
        <h1 className="h1">Send your order on WhatsApp</h1>
        <p className="mt-3">Your order is not placed until you press send in WhatsApp. We will then confirm delivery and payment.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a className="btn-primary" href={whatsappLink} target="_blank" rel="noreferrer">Open WhatsApp</a>
          <Link className="btn-outline" to="/shop" onClick={clear}>I have sent it</Link>
        </div>
      </div>
    );
  }

  if (!lines.length) {
    return <div className="wrap py-20 text-center"><h1 className="h1">Your cart is empty</h1><Link to="/shop" className="btn-primary mt-6">Go to shop</Link></div>;
  }

  const submitWhatsApp = (event) => {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget));
    const items = lines.map((line) => {
      const { product, variant } = findSku(line.sku);
      return `- ${line.qty} x ${product.name} ${variant.capacity} (${line.sku}) @ ${naira(variant.price)}`;
    }).join('\n');
    const url = waLink(`Hello ${config.brand}, I would like to order:\n\n${items}\n\nSubtotal: ${unpriced ? 'to be confirmed' : naira(total)}\n\nName: ${form.name}\nPhone: ${form.phone}${form.email ? `\nEmail: ${form.email}` : ''}\nState: ${form.state}\nCity: ${form.city}\nAddress: ${form.address}${form.notes ? `\nNotes: ${form.notes}` : ''}`);
    setWhatsappLink(url);
    window.open(url, '_blank', 'noopener');
    window.scrollTo(0, 0);
  };

  const payOnline = async (event) => {
    const form = event.currentTarget.form;
    const email = form.elements.email;
    email.required = true;
    if (!form.reportValidity()) {
      email.required = false;
      return;
    }
    email.required = false;
    const values = Object.fromEntries(new FormData(form));
    setPaying(true);
    setPaymentError('');
    try {
      const response = await fetch('/api/paystack/initialize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: values.email,
          customer: { name: values.name, phone: values.phone, address: values.address, city: values.city, state: values.state, notes: values.notes },
          items: lines.map(({ sku, qty }) => ({ sku, quantity: qty })),
        }),
      });
      const responseText = await response.text();
      let result;
      try {
        result = responseText ? JSON.parse(responseText) : null;
      } catch {
        result = null;
      }
      if (!result || typeof result !== 'object') {
        const contentType = response.headers.get('content-type') || 'no content type';
        throw new Error(`The payment endpoint returned HTTP ${response.status} (${contentType}), not JSON. Restart the npm run dev server and check PAYSTACK_SECRET_KEY in .dev.vars.`);
      }
      if (!response.ok || !result.authorizationUrl) throw new Error(result.error || 'Could not start Paystack checkout.');
      window.location.assign(result.authorizationUrl);
    } catch (error) {
      setPaymentError(error.message || 'Could not start payment. Please try again or choose WhatsApp ordering.');
      setPaying(false);
    }
  };

  const input = (name, label, props = {}) => (
    <label className="text-sm font-bold">{label}<input name={name} className="field" required maxLength={120} {...props} /></label>
  );

  return (
    <div className="wrap grid gap-8 py-10 md:grid-cols-[3fr_2fr]">
      <form onSubmit={submitWhatsApp} className="space-y-4">
        <h1 className="h1">Checkout</h1>
        {input('name', 'Full name', { autoComplete: 'name', pattern: '.*\\S.*' })}
        {input('phone', 'Phone number', { type: 'tel', autoComplete: 'tel', pattern: '\\+?[0-9 ]{10,17}', title: 'Enter a valid phone number, e.g. 0801 234 5678' })}
        {input('email', 'Email (required for website payment)', { type: 'email', required: false, autoComplete: 'email' })}
        <label className="block text-sm font-bold">State<select name="state" className="field" required defaultValue=""><option value="" disabled>Select a state</option>{states.map((state) => <option key={state}>{state}</option>)}</select></label>
        {input('city', 'City', { autoComplete: 'address-level2' })}
        {input('address', 'Delivery address', { autoComplete: 'street-address', maxLength: 300 })}
        {input('notes', 'Delivery instructions (optional)', { required: false, maxLength: 300 })}
        {paymentError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{paymentError}</p>}
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <button className="btn-primary w-full" type="button" onClick={payOnline} disabled={paying || unpriced}>{paying ? 'Connecting to Paystack…' : 'Pay on website'}</button>
          <button className="btn w-full bg-[#1f8f4e] text-white" type="submit">Order on WhatsApp</button>
        </div>
        <p className="text-sm text-ink/60">Website payment is processed securely by Paystack. It covers the product subtotal; delivery fees are confirmed separately.</p>
      </form>
      <aside className="card h-fit">
        <h2 className="h2">Order summary</h2>
        <ul className="mt-4 space-y-2 text-sm">{lines.map((line) => { const { variant } = findSku(line.sku); return <li key={line.sku} className="flex justify-between gap-3"><span>{line.qty} × {variant.capacity}</span><span>{variant.price === null ? naira(null) : naira(variant.price * line.qty)}</span></li>; })}</ul>
        <p className="mt-4 flex justify-between border-t border-forest/10 pt-4 font-extrabold"><span>Subtotal</span><span>{unpriced ? 'To be confirmed' : naira(total)}</span></p>
        <Link to="/cart" className="mt-3 inline-block text-sm underline">Edit cart</Link>
      </aside>
    </div>
  );
}







