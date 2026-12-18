// The contact form's post office. joyus.studio is on GitHub Pages and cannot receive a form, so the page posts here; this
// hands it to the site's own Netlify form, which emails hello@joyus.studio. It answers ok only when Netlify took the message.
const ALLOWED = ['https://joyus.studio', 'https://www.joyus.studio', 'http://localhost:8794', 'http://127.0.0.1:8794'];
export default async (req) => {
  const origin = req.headers.get('origin') || '';
  const head = { 'content-type': 'application/json', vary: 'Origin', ...(ALLOWED.includes(origin) ? { 'access-control-allow-origin': origin, 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'POST' } : {}) };
  const say = (status, body) => new Response(body ? JSON.stringify(body) : null, { status, headers: head });
  if (!ALLOWED.includes(origin)) return say(403, { ok: false });
  if (req.method === 'OPTIONS') return say(204);
  if (req.method !== 'POST') return say(405, { ok: false });
  let m; try { m = await req.json(); } catch { return say(400, { ok: false }); }
  const t = (k, n) => String(m?.[k] ?? '').trim().slice(0, n);
  const name = t('name', 200), email = t('email', 200), message = t('message', 10000), page = t('page', 200);
  if (t('website', 10)) return say(200, { ok: true });   // a field people never see: only bots fill it
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message) return say(400, { ok: false });
  const body = new URLSearchParams({ 'form-name': 'say-hi', subject: 'Say hi, from ' + (name || email).replace(/\s+/g, ' '), name, email, message, page });
  const r = await fetch(new URL('/', req.url), { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body });
  return say(r.ok ? 200 : 502, { ok: r.ok });
};
export const config = { path: '/send', rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
