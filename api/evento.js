// Conta o uso do app (ativação). Sem dados de clientes: só o nome do evento e o e-mail da compradora.
// Ver os números: GET /api/evento?key=WEBHOOK_KEY
import { redis, readBody, normEmail } from './_db.js';
const EVENTOS = ['entrou', 'primeiro_orcamento', 'gerou_orcamento', 'enviou_whatsapp', 'baixou_pdf', 'fechou', 'pagamento', 'link_cliente'];
export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      if (!process.env.WEBHOOK_KEY || req.query.key !== process.env.WEBHOOK_KEY) return res.status(401).json({ ok: false });
      const out = {};
      for (const ev of EVENTOS) out[ev] = { vezes: Number(await redis('GET', 'ev:' + ev) || 0), pessoas: Number(await redis('SCARD', 'evp:' + ev) || 0) };
      return res.status(200).json({ ok: true, eventos: out });
    }
    const b = await readBody(req), ev = String(b.ev || ''), email = normEmail(b.email);
    if (!EVENTOS.includes(ev)) return res.status(200).json({ ok: true });
    await redis('INCR', 'ev:' + ev);
    if (email) await redis('SADD', 'evp:' + ev, email);
    return res.status(200).json({ ok: true });
  } catch (e) { return res.status(200).json({ ok: false }); }
}
