import { jsx as _jsx, jsxs as _jsxs } from 'react/jsx-runtime';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import './index.css';
import { CartProvider } from './cart';
import Layout from './Layout';
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductPage from './pages/ProductPage';
import CartPage from './pages/CartPage';
import Checkout from './pages/Checkout';
import PaymentComplete from './pages/PaymentComplete';
import Admin from './pages/Admin';
import Info, { infoKeys } from './pages/Info';
import NotFound from './pages/NotFound';

createRoot(document.getElementById('root')).render(
  _jsx(StrictMode, {
    children: _jsx(CartProvider, {
      children: _jsx(BrowserRouter, {
        children: _jsx(Routes, {
          children: _jsxs(Route, {
            element: _jsx(Layout, {}),
            children: [
              _jsx(Route, { index: true, element: _jsx(Home, {}) }),
              _jsx(Route, { path: 'shop', element: _jsx(Shop, {}) }),
              _jsx(Route, { path: 'products/:slug', element: _jsx(ProductPage, {}) }),
              _jsx(Route, { path: 'cart', element: _jsx(CartPage, {}) }),
              _jsx(Route, { path: 'checkout', element: _jsx(Checkout, {}) }),
              _jsx(Route, { path: 'payment/complete', element: _jsx(PaymentComplete, {}) }),
              _jsx(Route, { path: 'admin', element: _jsx(Admin, {}) }),
              infoKeys.map((key) => _jsx(Route, { path: key, element: _jsx(Info, { page: key }, key) }, key)),
              _jsx(Route, { path: '*', element: _jsx(NotFound, {}) }),
            ],
          }),
        }),
      }),
    }),
  }),
);
