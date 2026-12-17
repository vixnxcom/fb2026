import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useEffect, useState } from 'react';
import { findSku } from './catalog';
const Ctx = createContext(null);
export const useCart = () => useContext(Ctx);
const KEY = 'cart-v1';
const clamp = (n) => Math.min(99, Math.max(0, Math.floor(n) || 0));
const load = () => {
    try {
        const raw = JSON.parse(localStorage.getItem(KEY) ?? '[]');
        return raw.filter((l) => findSku(l.sku)?.variant.inStock && clamp(l.qty) > 0).map((l) => ({ sku: l.sku, qty: clamp(l.qty) }));
    }
    catch {
        return [];
    }
};
export function CartProvider({ children }) {
    const [lines, setLines] = useState(load);
    useEffect(() => { try {
        localStorage.setItem(KEY, JSON.stringify(lines));
    }
    catch { /* storage blocked */ } }, [lines]);
    const setQty = (sku, qty) => setLines((ls) => ls.map((l) => (l.sku === sku ? { sku, qty: clamp(qty) } : l)).filter((l) => l.qty > 0));
    const add = (sku, qty) => setLines((ls) => ls.some((l) => l.sku === sku)
        ? ls.map((l) => (l.sku === sku ? { sku, qty: clamp(l.qty + qty) } : l))
        : [...ls, { sku, qty: clamp(qty) }]);
    const count = lines.reduce((s, l) => s + l.qty, 0);
    const total = lines.reduce((s, l) => s + (findSku(l.sku)?.variant.price ?? 0) * l.qty, 0);
    const unpriced = lines.some((l) => findSku(l.sku)?.variant.price == null);
    return _jsx(Ctx.Provider, { value: { lines, count, total, unpriced, add, setQty, clear: () => setLines([]) }, children: children });
}
