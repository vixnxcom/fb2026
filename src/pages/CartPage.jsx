import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link } from 'react-router-dom';
import { findSku, naira } from '../catalog';
import { useCart } from '../cart';
import { useTitle } from '../lib';
import { Quantity } from '../ui';
export default function CartPage() {
    useTitle('Cart');
    const { lines, total, unpriced, setQty } = useCart();
    if (!lines.length)
        return _jsxs("div", { className: "wrap py-20 text-center", children: [_jsx("h1", { className: "h1", children: "Your cart is empty" }), _jsx(Link, { to: "/shop", className: "btn-primary mt-6", children: "Go to shop" })] });
    return (_jsxs("div", { className: "wrap max-w-3xl py-10", children: [_jsx("h1", { className: "h1", children: "Your cart" }), _jsx("ul", { className: "mt-6 space-y-3", children: lines.map((l) => {
                    const { product, variant } = findSku(l.sku);
                    return (_jsxs("li", { className: "card flex flex-wrap items-center justify-between gap-3", children: [_jsxs("div", { children: [_jsxs("p", { className: "font-bold", children: [product.name, ", ", variant.capacity] }), _jsxs("p", { className: "text-sm", children: [naira(variant.price), " each", variant.price !== null && ` · ${naira(variant.price * l.qty)}`] })] }), _jsxs("div", { className: "flex items-center gap-3", children: [_jsx(Quantity, { value: l.qty, onChange: (n) => setQty(l.sku, n) }), _jsx("button", { className: "min-h-11 cursor-pointer text-sm underline", onClick: () => setQty(l.sku, 0), children: "Remove" })] })] }, l.sku));
                }) }), _jsxs("p", { className: "mt-6 flex justify-between text-lg font-extrabold", children: [_jsx("span", { children: "Subtotal" }), _jsx("span", { children: unpriced ? 'To be confirmed' : naira(total) })] }), _jsx("p", { className: "text-sm text-ink/60", children: "Delivery fee is confirmed before payment." }), _jsxs("div", { className: "mt-6 flex flex-wrap gap-3", children: [_jsx(Link, { to: "/checkout", className: "btn-primary", children: "Checkout" }), _jsx(Link, { to: "/shop", className: "btn-outline", children: "Continue shopping" })] })] }));
}
