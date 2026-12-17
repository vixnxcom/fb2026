import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link } from 'react-router-dom';
import { products } from '../catalog';
import { config } from '../config';
import { waLink, useTitle } from '../lib';
import { ProductCard, ProductImage } from '../ui';
const benefits = [['Four-in-one', 'Four connector types on a single drive.'], ['Convenient', 'Move files between compatible devices.'], ['Portable', 'Carry your storage with you.'], ['Your size', '128GB, 1TB or 2TB.']];
const steps = ['Select your preferred capacity.', 'Connect to a compatible device.', 'Transfer and access your files.'];
export default function Home() {
    useTitle('4-in-1 OTG Flash Drive Nigeria');
    const product = products[0];
    return (_jsxs(_Fragment, { children: [_jsxs("section",
         { className: "wrap grid items-center gap-8 py-10 md:grid-cols-2 md:py-16", 
            children: [_jsxs("div", { children: [_jsx("p", { className: "text-xs font-bold tracking-[0.2em] text-forest/60",
                 children: "SMART STORAGE" }), _jsx("h1",
                     { className: "mt-3 text-4xl leading-tight font-extrabold tracking-tight text-forest sm:text-5xl", children: "Your files. Your devices. One drive." }), _jsx("p", { className: "mt-4 max-w-md text-lg", children: "A versatile 4-in-1 storage solution for compatible smartphones, tablets and computers." }), _jsxs("div", { className: "mt-6 flex flex-wrap gap-3", children: [_jsx(Link, { to: "/shop", className: "btn-primary", children: "Shop now" }), _jsx("a", { href: waLink(`Hello ${config.brand}, I am interested in the ${product.name}.`), target: "_blank", rel: "noreferrer", className: "btn-outline", children: "Ask on WhatsApp" })] })] }), _jsx(ProductImage, { product: product })] }), _jsxs("section",
                         { className: "wrap", children: [_jsx("h2", { className: "h2", children: "Choose your capacity" }), _jsx("div", 
                            { className: "mt-5 grid gap-4 sm:grid-cols-3", children: product.variants.map((v) => _jsx(ProductCard,
                                 { product: product, sku: v.sku }, v.sku)) })] }), _jsx("section",
                                     { className: "wrap mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4", 
                                        children: benefits.map(([t, d]) => _jsxs("div",
                                             { className: "card", children: [_jsx("h3", { className: "font-extrabold text-forest", children: t }),
                                                 _jsx("p", { className: "mt-1 text-sm", children: d })] }, t)) }), _jsxs("section",
                                                     { className: "wrap mt-14", children: [_jsx("h2", { className: "h2", children: "How it works" }),
                                                         _jsx("ol", { className: "mt-5 grid gap-4 sm:grid-cols-3", 
                                                            children: steps.map((s, i) => _jsxs("li", { className: "card", children: [_jsx("span", 
                                                                { className: "text-3xl font-extrabold text-sage", children: i + 1 }), _jsx("p", 
                                                                    { className: "mt-2", children: s })] }, s)) })] }), _jsxs("section",
                                                                         { className: "wrap mt-14", children: [_jsx("h2",
                                                                             { className: "h2", children: "Why shop with us" }),
                                                                              _jsxs("ul", { className: "mt-4 grid gap-2 sm:grid-cols-3", 
                                                                                children: [_jsx("li",
                                                                                     { children: "\u2713 Order directly on WhatsApp" }),
                     _jsx("li", { children: "\u2713 Delivery within Nigeria, subject to coverage" }), _jsx("li", 
                        { children: "\u2713 Help before and after you order" })] })] })] }));
}
