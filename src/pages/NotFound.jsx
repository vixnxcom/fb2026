import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link } from 'react-router-dom';
export default function NotFound() {
    return _jsxs("div", { className: "wrap py-20 text-center", children: [_jsx("h1", { className: "h1", children: "Page not found" }), _jsx(Link, { to: "/shop", className: "btn-primary mt-6", children: "Go to shop" })] });
}
