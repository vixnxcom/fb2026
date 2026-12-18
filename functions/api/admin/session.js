import { requireAdmin, json, parseJson, validateSameOrigin, createAdminSession } from '../../../shared/admin.js';

export async function onRequestGet({ request, env }) {
  const cookie = request.headers.get('Cookie') || '';
  if (!/(?:^|;\s*)fb_admin=/.test(cookie)) return json({ authenticated: false });
  const denied = await requireAdmin(request, env);
  return denied ? denied : json({ authenticated: true });
}

export async function onRequestPost({ request, env }) {
  if (!validateSameOrigin(request)) return json({ error: 'Request origin was not accepted.' }, 403);
  const body = await parseJson(request);
  if (typeof body?.password !== 'string') return json({ error: 'Enter the admin password.' }, 400);
  if (!env.DB) return json({ error: 'Admin database is not connected. Bind a D1 database as DB.' }, 503);
  const cookie = await createAdminSession(env.ADMIN_PASSWORD, body.password, request);
  if (!cookie) return json({ error: 'Password was not accepted.' }, env.ADMIN_PASSWORD ? 401 : 503);
  return json({ authenticated: true }, 200, { 'Set-Cookie': cookie });
}

export async function onRequestDelete({ request }) {
  const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : '';
  return json({ authenticated: false }, 200, { 'Set-Cookie': `fb_admin=; HttpOnly; SameSite=Strict; Path=/api/admin; Max-Age=0${secure}` });
}
