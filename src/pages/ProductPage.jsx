import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { naira, products } from '../catalog';
import { useCart } from '../cart';
import { waLink, useTitle } from '../lib';
import { ProductImage, Quantity } from '../ui';
import NotFound from './NotFound';
export default function ProductPage() {
    const { slug } = useParams();
    const product = products.find((p) => p.slug === slug);
    const [params, setParams] = useSearchParams();
    const [qty, setQty] = useState(1);
    const [added, setAdded] = useState(false);
    const { add } = useCart();
    const navigate = useNavigate();
    useTitle(product?.name ?? 'Product not found');
    if (!product)
        return _jsx(NotFound, {});
    const v = product.variants.find((x) => x.sku === params.get('sku')) ?? product.variants[0];
    const message = `Hello, I am interested in purchasing your\n${product.name}.\n\nCapacity: ${v.capacity}\nQuantity: ${qty}\nProduct SKU: ${v.sku}\n\nPlease provide more information about\npayment and delivery.`;
    const details = [
        ['Connectors', 'Four connector types. The exact types are being confirmed with the factory, so ask us before ordering.'],
        ['Device compatibility', 'Depends on your device model and its ports. Send us your phone or computer model and we will check.'],
        ['Specifications', 'Full specifications will be published once verified.'],
        ['Delivery', 'Delivery fee and timing are confirmed with you before payment.'],
        ['Returns and warranty', 'Ask us for the current terms before you pay.'],
    ];
    return (_jsxs("div", { className: "wrap grid gap-8 py-8 md:grid-cols-2", children: [_jsx(ProductImage, { product: product, image: v.image, className: "md:sticky md:top-24" }), _jsxs("div", { children: [_jsx("h1", { className: "h1", children: product.name }), _jsx("p", { className: "mt-2 text-2xl font-extrabold", children: naira(v.price) }), _jsx("p", { className: "mt-3", children: product.summary }), _jsxs("fieldset", { className: "mt-5", children: [_jsx("legend", { className: "text-sm font-bold", children: "Capacity" }), _jsx("div", { className: "mt-2 flex gap-2", children: product.variants.map((x) => (_jsx("button", { "aria-pressed": x.sku === v.sku, onClick: () => { setParams({ sku: x.sku }, { replace: true }); setAdded(false); }, className: x.sku === v.sku ? 'btn-primary' : 'btn-outline', children: x.capacity }, x.sku))) })] }), _jsxs("p", { className: "mt-3 text-sm text-ink/60", children: [v.inStock ? 'Available to order' : 'Out of stock', " \u00B7 SKU ", v.sku] }), _jsx("div", { className: "mt-4", children: _jsx(Quantity, { value: qty, onChange: (n) => { setQty(n); setAdded(false); } }) }), _jsxs("div", { className: "mt-4 grid gap-3 sm:grid-cols-2", children: [_jsx("button", { className: "btn-outline", disabled: !v.inStock, onClick: () => { add(v.sku, qty); setAdded(true); }, children: "Add to cart" }), _jsx("button", { className: "btn-primary", disabled: !v.inStock, onClick: () => { add(v.sku, qty); navigate('/checkout'); }, children: "Buy now" }), _jsx("a", { className: "btn bg-[#1f8f4e] text-white sm:col-span-2", href: waLink(message), target: "_blank", rel: "noreferrer", children: "Order via WhatsApp" })] }), _jsx("p", { role: "status", className: "mt-3 text-sm font-bold text-forest", children: added && _jsxs(_Fragment, { children: ["Added to cart. ", _jsx(Link, { to: "/cart", className: "underline", children: "View cart" })] }) }), _jsx("div", { className: "mt-6 divide-y divide-forest/10 border-y border-forest/10", children: details.map(([t, d]) => _jsxs("details", { className: "py-3", children: [_jsx("summary", { className: "cursor-pointer font-bold", children: t }), _jsx("p", { className: "mt-2 text-sm", children: d })] }, t)) })] })] }));
}
