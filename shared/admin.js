const text = (value, limit = 250) => typeof value === 'string' ? value.trim().slice(0, limit) : '';

export const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), {
  status,
  headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers },
});

const hmac = async (value, secret) => {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const signature = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(value)));
  return btoa(String.fromCharCode(...signature)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
};

const constantTimeEqual = async (left, right) => {
  const [a, b] = await Promise.all([
    crypto.subtle.digest('SHA-256', new TextEncoder().encode(left)),
    crypto.subtle.digest('SHA-256', new TextEncoder().encode(right)),
  ]);
  const aa = new Uint8Array(a);
  const bb = new Uint8Array(b);
  let difference = 0;
  for (let i = 0; i < aa.length; i += 1) difference |= aa[i] ^ bb[i];
  return difference === 0;
};

export const cookieValue = (request, name) => {
  const cookie = request.headers.get('Cookie') || '';
  const match = cookie.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : '';
};

const sessionToken = async (expiry, secret) => `${expiry}.${await hmac(String(expiry), secret)}`;

export async function createAdminSession(password, supplied, request) {
  if (!password || !await constantTimeEqual(supplied, password)) return null;
  const expiry = Date.now() + 12 * 60 * 60 * 1000;
  const value = await sessionToken(expiry, password);
  const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : '';
  return `fb_admin=${encodeURIComponent(value)}; HttpOnly; SameSite=Strict; Path=/api/admin; Max-Age=43200${secure}`;
}

export async function requireAdmin(request, env) {
  if (!env.ADMIN_PASSWORD) return json({ error: 'Admin access is not configured. Set ADMIN_PASSWORD as a secret.' }, 503);
  const value = cookieValue(request, 'fb_admin');
  const [expiryText, signature] = value.split('.');
  const expiry = Number(expiryText);
  if (!signature || !Number.isFinite(expiry) || expiry <= Date.now()) return json({ error: 'Please sign in to the admin dashboard.' }, 401);
  if (!await constantTimeEqual(signature, await hmac(String(expiry), env.ADMIN_PASSWORD))) return json({ error: 'Please sign in to the admin dashboard.' }, 401);
  if (!env.DB) return json({ error: 'Admin database is not connected. Bind a D1 database as DB.' }, 503);
  return null;
}

export function validateSameOrigin(request) {
  const origin = request.headers.get('Origin');
  return !origin || origin === new URL(request.url).origin;
}

export const cleanText = text;

export async function parseJson(request) {
  try { return await request.json(); } catch { return null; }
}
