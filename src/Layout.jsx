import darkWordmark from './assets/floffybonny-wordmark-dark.png';
import lightWordmark from './assets/floffybonny-wordmark-light.png';
import brandLogo from './assets/floffybonny-logo-v3.png';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Mail, Menu, MessageCircle, ShoppingBag, X } from 'lucide-react';
import { config } from './config';
import { useCart } from './cart';
import { waLink } from './lib';
import DeliveryMarquee from './DeliveryMarquee';
const nav = [['/', 'Home'], ['/shop', 'Shop'], ['/about', 'About'], ['/contact', 'Contact']];
const policies = [['/faq', 'FAQ'], ['/shipping-policy', 'Delivery'], ['/returns-policy', 'Returns'], ['/privacy-policy', 'Privacy'], ['/terms', 'Terms']];
const footerContactClass = 'group inline-flex w-fit items-center gap-2 rounded-md text-cream/80 transition-colors hover:text-white active:text-[#ec0082] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white';
const footerIconClass = 'shrink-0 text-white/65 transition-colors group-hover:text-white group-active:text-[#ec0082]';
export default function Layout() {
    const { count } = useCart();
    const [open, setOpen] = useState(false);
    const { pathname } = useLocation();
    useEffect(() => { setOpen(false); window.scrollTo(0, 0); }, [pathname]);
    const links = nav.map(([to, label]) => (_jsx(NavLink, { to: to, className: ({ isActive }) => `py-2 text-sm font-bold ${isActive ? 'text-forest underline underline-offset-8' : 'text-ink/70'}`, children: label }, to)));
    return (_jsxs("div", { className: "flex min-h-dvh flex-col", 
        children: [config.announcement && _jsx("p", 
            { className: "offer-announcement px-4 py-2 text-center text-xs font-medium text-white", children: config.announcement }),
             _jsxs("header", { className: "sticky top-0 z-20 border-b border-forest/10 bg-cream/95 backdrop-blur",
                 children: [_jsxs("div", { className: "wrap flex h-16 items-center justify-between",
                     children: [_jsxs(Link, { to: "/", className: "inline-flex items-center gap-2 text-lg font-extrabold text-forest", children: [_jsx("img", { src: brandLogo, alt: "", className: "size-11 shrink-0 rounded-full bg-white object-contain ring-1 ring-black/10" }), _jsx("img", { src: darkWordmark, alt: "FloffyBonny", className: "h-auto w-32 sm:w-36" })] }), _jsx("nav", { className: "hidden gap-8 md:flex", children: links }),
                         _jsxs("div", { className: "flex items-center", children: [_jsxs(Link, 
                            { to: "/cart", "aria-label": `Cart, ${count} items`, 
                            className: "relative grid size-11 place-items-center",
                             children: [_jsx(ShoppingBag, { size: 22 }), count > 0 && _jsx("span", 
                                { className: "absolute top-0 right-0 grid min-w-5 place-items-center rounded-full bg-forest px-1 text-xs font-bold text-cream", children: count })] }), _jsx("button",
                                     { className: "grid size-11 place-items-center md:hidden", "aria-label": "Menu",
                                         "aria-expanded": open, onClick: () => setOpen(!open), children: open ? _jsx(X, {}) : _jsx(Menu, {}) })] })] }),
                                          open && _jsx("nav", { className: "wrap flex flex-col pb-3 md:hidden", children: links })] }), _jsx(DeliveryMarquee, {}),
                                           _jsx("main", { className: "flex-1", children: _jsx(Outlet, {}) }), _jsxs("footer", 
                                            { className: "mt-16 bg-[#000000] pt-10 pb-24 text-cream", 
                                                children: [_jsxs("div", { className: "wrap grid gap-8 text-sm sm:grid-cols-3", 
            children: [_jsxs("div", { children: [_jsx("img", { src: brandLogo, alt: "FloffyBonny logo", className: "mb-3 size-16 rounded-full bg-white object-contain" }), _jsx("img", { src: lightWordmark, alt: "FloffyBonny", className: "h-auto w-44" }), _jsx("p", { className: "mt-2 text-cream/70", 
                                                            children: "FloffyBonny is an online gadget store with the goal of removing the burden of high costs when buying new accessories." }), _jsx("p", { className: "mt-2 text-cream/70", children: "We are inventing new ways to make accessory shopping fun while cutting costs and making the accessories you love more affordable." }), _jsx("p", { className: "mt-3 font-extrabold text-white", children: "Shop quality. Spend less. More fun." })] }), _jsx("div", { className: "flex flex-col gap-2", children: policies.map(([to, l]) => _jsx(Link, { to: to, children: l }, to)) }), _jsxs("div", { className: "flex flex-col gap-2", children: [_jsxs("a", { href: waLink(`Hello ${config.brand}, I have a question.`), target: "_blank", rel: "noreferrer", className: footerContactClass, children: [_jsx(MessageCircle, { size: 17, "aria-hidden": true, className: footerIconClass }), "WhatsApp us"] }), config.email && _jsxs("a", { href: `mailto:${config.email}`, className: footerContactClass, children: [_jsx(Mail, { size: 17, "aria-hidden": true, className: footerIconClass }), config.email] }), Object.entries(config.social).filter(([, u]) => u).map(([n, u]) => _jsx("a", { href: u, target: "_blank", rel: "noreferrer", children: n }, n))] })] }), _jsxs("p", { className: "wrap mt-8 text-xs text-cream/50", children: ["\u00A9 ", new Date().getFullYear(), " ", _jsx("img", { src: lightWordmark, alt: "FloffyBonny", className: "inline-block h-auto w-24 align-middle" })] })] }), !['/cart', '/checkout', '/admin'].includes(pathname) && !pathname.startsWith('/products/') && (_jsx("a", { href: waLink(`Hello ${config.brand}, I have a question.`), target: "_blank", rel: "noreferrer", "aria-label": "Chat on WhatsApp", className: "fixed right-4 bottom-4 z-30 grid size-14 place-items-center rounded-full bg-[#1f8f4e] text-white shadow-lg", children: _jsx(MessageCircle, {}) }))] }));
}



