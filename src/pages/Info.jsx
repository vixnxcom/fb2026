import brandLogo from '../assets/floffybonny-logo-v3.png';
import { jsx as _jsx, jsxs as _jsxs } from 'react/jsx-runtime';
import { config } from '../config';
import { waLink, useTitle } from '../lib';

// Draft policy wording: confirm business-specific terms before launch.
const pages = {
  about: ['About us', []],
  contact: ['Contact us', [['WhatsApp', 'The quickest way to reach us about products, orders and delivery.']]],
  faq: ['Frequently asked questions', [
    ['Do I need an account?', 'No. You can order as a guest.'],
    ['How do I pay?', 'Choose Order on WhatsApp to send an order for confirmation, or choose Pay on website to pay through Paystack. The online payment covers the product subtotal; delivery charges are confirmed separately.'],
    ['Will it work with my device?', 'It is compatible with all devices - PC, Apple and Android .'],
  ]],
  'shipping-policy': ['Delivery policy', [['Delivery times and fees', 'Same-day delivery is available for Abuja residents. Next-day shipping is available for customers elsewhere within Nigeria. Website payment covers products; delivery fees are confirmed separately.']]],
  'returns-policy': ['Returns and refunds', [['Before you pay', 'Our full returns and warranty terms are being finalised. Ask us for the terms that apply to your order before you pay.']]],
  'privacy-policy': ['Privacy policy', [
    ['Your cart', 'Your cart is saved in your own browser.'],
    ['WhatsApp orders', 'If you choose WhatsApp ordering, the details are placed in a WhatsApp message that you review before sending. We use the information you send to handle your order.'],
    ['Website payments and order records', 'If you choose website payment, we send your name, email, phone, delivery details and order items to Paystack to process the payment. Paystack processes your payment information; this website does not receive or store your card or bank account details. The store keeps order and delivery details in its order database so authorized staff can manage payment, delivery and support.'],
    ['Fonts', 'Fonts are loaded from Google Fonts, which receives your IP address when the page loads.'],
  ]],
  terms: ['Terms and conditions', [['Orders and payment', 'WhatsApp orders are confirmed after we agree availability, delivery and payment details. Website orders are confirmed after Paystack verifies payment. Website payment covers the product subtotal; delivery fees are confirmed separately.']]],
};

export const infoKeys = Object.keys(pages);
export default function Info({ page }) {
  const [title, sections] = pages[page];
  useTitle(title);
  if (page === 'about') {
    return (
      <div className="wrap max-w-2xl py-10">
        <img src={brandLogo} alt="FloffyBonny logo" className="mb-6 w-40 rounded-2xl bg-white object-contain sm:w-48" />
        <h1 className="h1">Welcome to FloffyBonny!</h1>
        <p className="mt-6">FloffyBonny is a high-end online gadget store with the goal of removing the burden of exorbitant prices when buying new accessories without compromising on good quality, durability and efficiency.</p>
        <p className="mt-4">We are inventing new ways to make accessory shopping fun while maintaining value, cutting costs and making the accessories you love more affordable.</p>
        <p className="mt-6 font-extrabold text-forest">Shop quality. Spend less. More fun.</p>
      </div>
    );
  }
  return (
    <div className="wrap max-w-2xl py-10">
      <h1 className="h1">{title}</h1>
      {sections.map(([heading, body]) => _jsxs('section', { className: 'mt-6', children: [_jsx('h2', { className: 'font-extrabold text-forest', children: heading }), _jsx('p', { className: 'mt-1', children: body })] }, heading))}
      {page === 'contact' && _jsx('a', { className: 'btn-primary mt-6', href: waLink(`Hello ${config.brand}, I have a question.`), target: '_blank', rel: 'noreferrer', children: 'Message us on WhatsApp' })}
    </div>
  );
}

