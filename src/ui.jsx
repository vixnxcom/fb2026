import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link } from 'react-router-dom';
import { Minus, Plus } from 'lucide-react';
import { naira } from './catalog';
export function ProductImage({ product, image, className = '' }) {
    const src = image ?? product.image;
    if (src)
        return _jsx("img", { src, alt: product.name, className: `aspect-square w-full rounded-2xl bg-white object-contain ${className}` });
    return (_jsxs("div", { className: `flex aspect-square w-full flex-col items-center justify-center gap-3 rounded-2xl bg-sage/30 ${className}`, children: [_jsxs("svg", { viewBox: "0 0 120 48", className: "w-1/2", "aria-hidden": "true", children: [_jsx("rect", { x: "24", y: "8", width: "72", height: "32", rx: "8", fill: "#17251D" }), _jsx("rect", { x: "6", y: "16", width: "18", height: "16", rx: "2", fill: "#7d8f7c" }), _jsx("rect", { x: "96", y: "18", width: "18", height: "12", rx: "5", fill: "#7d8f7c" })] }), _jsx("span", { className: "text-xs font-medium text-forest/60", children: "Product photo coming soon" })] }));
}
export function ProductCard({ product, sku }) {
    const v = product.variants.find((x) => x.sku === sku);
    return (_jsxs("article", { className: "card flex flex-col gap-3", children: [_jsx(ProductImage, { product: product, image: v.image }), _jsxs("div", { children: [_jsx("p", { className: "text-2xl font-extrabold text-forest", children: v.capacity }), _jsx("p", { className: "text-sm", children: product.name }), _jsx("p", { className: "mt-1 font-bold", children: naira(v.price) }), _jsx("p", { className: "text-sm text-ink/60", children: v.inStock ? 'Available to order' : 'Out of stock' })] }), _jsx(Link, { to: `/products/${product.slug}?sku=${v.sku}`, className: "btn-outline mt-auto", children: "View product" })] }));
}
export function Quantity({ value, onChange }) {
    return (_jsxs("div", { className: "inline-flex items-center rounded-full border border-forest/20 bg-white", children: [_jsx("button", { type: "button", "aria-label": "Decrease quantity", className: "grid size-11 cursor-pointer place-items-center disabled:opacity-30", disabled: value <= 1, onClick: () => onChange(value - 1), children: _jsx(Minus, { size: 16 }) }), _jsx("span", { className: "w-8 text-center font-bold", "aria-live": "polite", children: value }), _jsx("button", { type: "button", "aria-label": "Increase quantity", className: "grid size-11 cursor-pointer place-items-center disabled:opacity-30", disabled: value >= 99, onClick: () => onChange(value + 1), children: _jsx(Plus, { size: 16 }) })] }));
}
