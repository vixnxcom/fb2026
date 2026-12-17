import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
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
    const [link, setLink] = useState('');
    if (link)
        return (_jsxs("div", { className: "wrap max-w-xl py-16 text-center", children: [_jsx("h1", { className: "h1", children: "Send your order on WhatsApp" }), _jsx("p", { className: "mt-3", children: "Your order is not placed until you press send in WhatsApp. We will then confirm price, delivery and payment." }), _jsxs("div", { className: "mt-6 flex flex-wrap justify-center gap-3", children: [_jsx("a", { className: "btn-primary", href: link, target: "_blank", rel: "noreferrer", children: "Open WhatsApp" }), _jsx(Link, { className: "btn-outline", to: "/shop", onClick: clear, children: "I have sent it" })] })] }));
    if (!lines.length)
        return _jsxs("div", { className: "wrap py-20 text-center", children: [_jsx("h1", { className: "h1", children: "Your cart is empty" }), _jsx(Link, { to: "/shop", className: "btn-primary mt-6", children: "Go to shop" })] });
    const submit = (e) => {
        e.preventDefault();
        const f = Object.fromEntries(new FormData(e.currentTarget));
        const items = lines.map((l) => {
            const { product, variant } = findSku(l.sku);
            return `- ${l.qty} x ${product.name} ${variant.capacity} (${l.sku}) @ ${naira(variant.price)}`;
        }).join('\n');
        const url = waLink(`Hello ${config.brand}, I would like to order:\n\n${items}\n\nSubtotal: ${unpriced ? 'to be confirmed' : naira(total)}\n\nName: ${f.name}\nPhone: ${f.phone}${f.email ? `\nEmail: ${f.email}` : ''}\nState: ${f.state}\nCity: ${f.city}\nAddress: ${f.address}${f.notes ? `\nNotes: ${f.notes}` : ''}`);
        setLink(url);
        window.open(url, '_blank', 'noopener');
        window.scrollTo(0, 0);
    };
    const input = (name, label, props = {}) => (_jsxs("label", { className: "text-sm font-bold", children: [label, _jsx("input", { name: name, className: "field", required: true, maxLength: 120, ...props })] }));
    return (_jsxs("div", { className: "wrap grid gap-8 py-10 md:grid-cols-[3fr_2fr]", children: [_jsxs("form", { onSubmit: submit, className: "space-y-4", children: [_jsx("h1", { className: "h1", children: "Checkout" }), input('name', 'Full name', { autoComplete: 'name', pattern: '.*\\S.*' }), input('phone', 'Phone number', { type: 'tel', autoComplete: 'tel', pattern: '\\+?[0-9 ]{10,17}', title: 'Enter a valid phone number, e.g. 0801 234 5678' }), input('email', 'Email (optional)', { type: 'email', required: false, autoComplete: 'email' }), _jsxs("label", { className: "block text-sm font-bold", children: ["State", _jsxs("select", { name: "state", className: "field", required: true, defaultValue: "", children: [_jsx("option", { value: "", disabled: true, children: "Select a state" }), states.map((s) => _jsx("option", { children: s }, s))] })] }), input('city', 'City', { autoComplete: 'address-level2' }), input('address', 'Delivery address', { autoComplete: 'street-address', maxLength: 300 }), input('notes', 'Delivery instructions (optional)', { required: false, maxLength: 300 }), _jsx("button", { className: "btn w-full bg-[#1f8f4e] text-white", children: "Order on WhatsApp" }), _jsx("p", { className: "text-sm text-ink/60", children: "Online card payment is coming soon. Your details go into a WhatsApp message that you review before sending." })] }), _jsxs("aside", { className: "card h-fit", children: [_jsx("h2", { className: "h2", children: "Order summary" }), _jsx("ul", { className: "mt-4 space-y-2 text-sm", children: lines.map((l) => { const { variant } = findSku(l.sku); return _jsxs("li", { className: "flex justify-between gap-3", children: [_jsxs("span", { children: [l.qty, " \u00D7 ", variant.capacity] }), _jsx("span", { children: variant.price === null ? naira(null) : naira(variant.price * l.qty) })] }, l.sku); }) }), _jsxs("p", { className: "mt-4 flex justify-between border-t border-forest/10 pt-4 font-extrabold", children: [_jsx("span", { children: "Subtotal" }), _jsx("span", { children: unpriced ? 'To be confirmed' : naira(total) })] }), _jsx(Link, { to: "/cart", className: "mt-3 inline-block text-sm underline", children: "Edit cart" })] })] }));
}
