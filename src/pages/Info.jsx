import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { config } from '../config';
import { waLink, useTitle } from '../lib';
// Draft wording. The business must confirm policies before launch.
const pages = {
    about: ['About us', [['Who we are', `${config.brand} is a Nigerian gadget retail brand, starting with a 4-in-1 OTG flash drive in three capacities.`]]],
    contact: ['Contact us', [['WhatsApp', 'The quickest way to reach us about products, orders and delivery.']]],
    faq: ['Frequently asked questions', [
            ['Do I need an account?', 'No. You can order as a guest.'],
            ['How do I pay?', 'Send your order on WhatsApp and we will confirm the total and payment details. Online payment is coming soon.'],
            ['Will it work with my device?', 'Send us your device model before ordering and we will check.'],
        ]],
    'shipping-policy': ['Delivery policy', [['Delivery times', 'Same-day delivery is available for Abuja residents. Next-day shipping is available for customers elsewhere within Nigeria. Delivery fees are confirmed before payment.']]],
    'returns-policy': ['Returns and refunds', [['Before you pay', 'Our full returns and warranty terms are being finalised. Ask us for the terms that apply to your order before you pay.']]],
    'privacy-policy': ['Privacy policy', [
            ['Your cart', 'Your cart is saved in your own browser.'],
            ['Your order details', 'This website does not store the details you type at checkout. They are placed in a WhatsApp message that you choose whether to send, and we use what you send to handle your order.'],
            ['Fonts', 'Fonts are loaded from Google Fonts, which receives your IP address when the page loads.'],
        ]],
    terms: ['Terms and conditions', [['Orders', 'An order is confirmed only after we agree price, availability and delivery with you and payment is verified.']]],
};
export const infoKeys = Object.keys(pages);
export default function Info({ page }) {
    const [title, sections] = pages[page];
    useTitle(title);
    return (_jsxs("div", { className: "wrap max-w-2xl py-10", children: [_jsx("h1", { className: "h1", children: title }), sections.map(([h, body]) => _jsxs("section", { className: "mt-6", children: [_jsx("h2", { className: "font-extrabold text-forest", children: h }), _jsx("p", { className: "mt-1", children: body })] }, h)), page === 'contact' && _jsx("a", { className: "btn-primary mt-6", href: waLink(`Hello ${config.brand}, I have a question.`), target: "_blank", rel: "noreferrer", children: "Message us on WhatsApp" })] }));
}
