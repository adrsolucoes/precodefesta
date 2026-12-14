// Banco simples no Upstash Redis (plano grátis). Variáveis na Vercel:
// UPSTASH_REDIS_REST_URL e UPSTASH_REDIS_REST_TOKEN
export async function redis(...cmd) {
  const url = process.env.UPSTASH_REDIS_REST_URL, token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new Error('Banco não configurado (UPSTASH_REDIS_REST_URL e UPSTASH_REDIS_REST_TOKEN).');
  const r = await fetch(url, { method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, body: JSON.stringify(cmd) });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}
export const normEmail = e => String(e || '').trim().toLowerCase();
export async function getCompra(email) { const v = await redis('GET', 'compra:' + normEmail(email)); return v ? JSON.parse(v) : null; }
export async function setCompra(email, c) { await redis('SET', 'compra:' + normEmail(email), JSON.stringify(c)); }
export async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') { try { return JSON.parse(req.body); } catch (e) { return {}; } }
  const chunks = []; for await (const ch of req) chunks.push(ch);
  const s = Buffer.concat(chunks).toString('utf8'); try { return JSON.parse(s); } catch (e) { return {}; }
}
