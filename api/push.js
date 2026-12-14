// Liga e desliga os avisos no celular da decoradora.
// GET  /api/push               -> {pub} (chave pública para assinar)
// POST {email, tk, sub}        -> guarda a assinatura deste aparelho
// POST {email, tk, off: endpoint} -> tira este aparelho
// POST {email, tk, teste:1}    -> manda um aviso de teste
import { redis, readBody, normEmail, tokenOk } from './_db.js';
import { avisa } from './_push.js';
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') return res.status(200).json({ ok: !!process.env.VAPID_PUBLIC, pub: process.env.VAPID_PUBLIC || '' });
    const b = await readBody(req), email = normEmail(b.email);
    if (!email || !tokenOk(email, b.tk)) return res.status(401).json({ ok: false });
    const k = 'push:' + email;
    if (b.off) {
      const subs = (await redis('SMEMBERS', k)) || [];
      for (const s of subs) { try { if (JSON.parse(s).endpoint === b.off) await redis('SREM', k, s); } catch (e) {} }
      return res.status(200).json({ ok: true });
    }
    if (b.sub && b.sub.endpoint) {
      const subs = (await redis('SMEMBERS', k)) || [];
      for (const s of subs) { try { if (JSON.parse(s).endpoint === b.sub.endpoint) await redis('SREM', k, s); } catch (e) {} }
      await redis('SADD', k, JSON.stringify({ endpoint: b.sub.endpoint, keys: b.sub.keys }));
    }
    if (b.teste) { const n = await avisa(email, { t: 'Avisos ligados', b: 'Quando a cliente abrir ou aprovar um orçamento, você fica sabendo aqui.', u: '/app/#orcamentos' }); return res.status(200).json({ ok: true, n }); }
    return res.status(200).json({ ok: true });
  } catch (e) { return res.status(500).json({ ok: false, erro: String(e.message || e) }); }
}
