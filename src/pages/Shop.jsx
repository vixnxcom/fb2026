import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { products } from '../catalog';
import { useTitle } from '../lib';
import { ProductCard } from '../ui';
export default function Shop() {
    useTitle('Shop');
    const [sort, setSort] = useState('small');
    const items = products.flatMap((product) => product.variants.map((v, i) => ({ product, v, i })));
    items.sort((a, b) => sort === 'large' ? b.i - a.i : sort === 'price' ? (a.v.price ?? Infinity) - (b.v.price ?? Infinity) : a.i - b.i);
    const priced = items.some((x) => x.v.price !== null);
    return (_jsxs("div", { className: "wrap py-10", children: [_jsxs("div", { className: "flex flex-wrap items-end justify-between gap-4", children: [_jsx("h1", { className: "h1", children: "Shop" }), _jsxs("label", { className: "text-sm font-bold", children: ["Sort by", _jsxs("select", { className: "field", value: sort, onChange: (e) => setSort(e.target.value), children: [_jsx("option", { value: "small", children: "Capacity: low to high" }), _jsx("option", { value: "large", children: "Capacity: high to low" }), priced && _jsx("option", { value: "price", children: "Price: low to high" })] })] })] }), _jsx("div", { className: "mt-6 grid gap-4 sm:grid-cols-3", children: items.map(({ product, v }) => _jsx(ProductCard, { product: product, sku: v.sku }, v.sku)) })] }));
}
