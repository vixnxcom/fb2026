import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { onRequestPost as initializePaystack } from './functions/api/paystack/initialize.js';
import { onRequestGet as verifyPaystack } from './functions/api/paystack/verify.js';
import { onRequestPost as paystackWebhook } from './functions/api/paystack/webhook.js';
import { onRequestGet as adminSessionGet, onRequestPost as adminSessionPost, onRequestDelete as adminSessionDelete } from './functions/api/admin/session.js';
import { onRequestGet as adminSummaryGet } from './functions/api/admin/summary.js';
import { onRequestGet as adminCustomersGet } from './functions/api/admin/customers.js';
import { onRequestGet as adminOrdersGet, onRequestPost as adminOrdersPost } from './functions/api/admin/orders.js';
import { onRequestPatch as adminOrderPatch } from './functions/api/admin/orders/[id].js';
import { onRequestGet as adminInventoryGet, onRequestPatch as adminInventoryPatch } from './functions/api/admin/inventory.js';
import { createLocalD1 } from './local/d1.js';

function readLocalVars() {
  const vars = {};
  try {
    const content = readFileSync(resolve(process.cwd(), '.dev.vars'), 'utf8');
    for (const line of content.split(/\r?\n/)) {
      const match = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
      if (!match) continue;
      let value = match[2];
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      }
      vars[match[1]] = value;
    }
  } catch {
    // Missing .dev.vars is handled by the function with a clear setup response.
  }
  return vars;
}

async function readRequestBody(request) {
  const chunks = [];
  for await (const chunk of request) chunks.push(Buffer.from(chunk));
  return Buffer.concat(chunks);
}

function paystackLocalApi() {
  const handlers = {
    'POST /api/paystack/initialize': initializePaystack,
    'GET /api/paystack/verify': verifyPaystack,
    'POST /api/paystack/webhook': paystackWebhook,
    'GET /api/admin/session': adminSessionGet,
    'POST /api/admin/session': adminSessionPost,
    'DELETE /api/admin/session': adminSessionDelete,
    'GET /api/admin/summary': adminSummaryGet,
    'GET /api/admin/customers': adminCustomersGet,
    'GET /api/admin/orders': adminOrdersGet,
    'POST /api/admin/orders': adminOrdersPost,
    'GET /api/admin/inventory': adminInventoryGet,
    'PATCH /api/admin/inventory': adminInventoryPatch,
  };

  return {
    name: 'local-api',
    configureServer(server) {
      const db = createLocalD1();
      const vars = readLocalVars();
      server.middlewares.use(async (incoming, outgoing, next) => {
        const url = new URL(incoming.url || '/', `http://${incoming.headers.host || 'localhost'}`);
        let handler = handlers[`${incoming.method} ${url.pathname}`];
        let params = {};
        const orderRoute = url.pathname.match(/^\/api\/admin\/orders\/([^/]+)$/);
        if (!handler && incoming.method === 'PATCH' && orderRoute) {
          handler = adminOrderPatch;
          params = { id: decodeURIComponent(orderRoute[1]) };
        }
        if (!handler) return next();

        try {
          const headers = new Headers();
          for (const [name, value] of Object.entries(incoming.headers)) {
            if (Array.isArray(value)) value.forEach((item) => headers.append(name, item));
            else if (value !== undefined) headers.set(name, value);
          }
          const body = !['GET', 'HEAD', 'DELETE'].includes(incoming.method) ? await readRequestBody(incoming) : undefined;
          const request = new Request(url, { method: incoming.method, headers, body: body?.length ? body : undefined });
          const env = { ...vars, PAYSTACK_SECRET_KEY: vars.PAYSTACK_SECRET_KEY || process.env.PAYSTACK_SECRET_KEY, ADMIN_PASSWORD: vars.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD, DB: db };
          const response = await handler({ request, env, params });
          outgoing.statusCode = response.status;
          response.headers.forEach((value, name) => outgoing.setHeader(name, value));
          outgoing.end(Buffer.from(await response.arrayBuffer()));
        } catch (error) {
          server.config.logger.error(`[${url.pathname}] ${error instanceof Error ? error.message : 'Local API error'}`);
          outgoing.statusCode = 500;
          outgoing.setHeader('Content-Type', 'application/json; charset=utf-8');
          outgoing.end(JSON.stringify({ error: 'The local payment endpoint failed. Check the Vite terminal for details.' }));
        }
      });
    },
  };
}

export default defineConfig({ plugins: [react(), tailwindcss(), paystackLocalApi()] });
