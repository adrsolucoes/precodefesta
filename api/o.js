// Link curto do orçamento: precodefesta.vercel.app/o/x7k2abc
// POST {email, tk, lk, d}  (app da decoradora) -> {id}
// GET  /o/ID               -> página com prévia bonita no WhatsApp e abre o orçamento
// GET  /api/o?id=ID&json=1 -> {d} (a página da cliente carrega por aqui)
import { redis, readBody, normEmail, tokenOk, rid, esc } from './_db.js';
const DIAS = 180, TTL = 60 * 60 * 24 * DIAS;
const okId = s => /^[a-z0-9]{5,12}$/.test(s), okLk = s => /^[a-z0-9]{8,64}$/i.test(s);
const brl = v => 'R$ ' + Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
const dataBR = s => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || ''); return m ? `${m[3]}/${m[2]}` : ''; };
export default async function handler(req, res) {
  try {
    if (req.method === 'POST') {
      res.setHeader('Cache-Control', 'no-store');
      const b = await readBody(req), email = normEmail(b.email), lk = String(b.lk || '');
      if (!email || !tokenOk(email, b.tk)) return res.status(401).json({ ok: false });
      if (!okLk(lk) || !b.d || typeof b.d !== 'object') return res.status(400).json({ ok: false });
      const s = JSON.stringify(b.d);
      if (s.length > 200 * 1024) return res.status(413).json({ ok: false });
      let id = await redis('GET', 'lkid:' + lk);
      if (!id) { for (let i = 0; i < 5; i++) { const t = rid(7); if (!(await redis('EXISTS', 'o:' + t))) { id = t; break; } } }
      await redis('SET', 'o:' + id, s, 'EX', TTL);
      await redis('SET', 'lkid:' + lk, id, 'EX', TTL);
      await redis('SET', 'lkown:' + lk, email, 'EX', TTL);
      return res.status(200).json({ ok: true, id });
    }
    const id = String(req.query.id || '').toLowerCase();
    const v = okId(id) ? await redis('GET', 'o:' + id) : null;
    if (req.query.json) {
      res.setHeader('Cache-Control', 'no-store');
      return v ? res.status(200).json({ ok: true, d: JSON.parse(v) }) : res.status(404).json({ ok: false });
    }
    const d = v ? JSON.parse(v) : null;
    const host = req.headers['x-forwarded-host'] || req.headers.host || 'precodefesta.vercel.app';
    const base = 'https://' + host;
    const marca = d && d.b && d.b.n ? d.b.n : 'Decoração de festa';
    const titulo = d ? `Orçamento${d.t ? ' · ' + d.t : ''}${d.cl ? ' para ' + d.cl : ''}` : 'Orçamento de festa';
    const menor = d && d.ops && d.ops.length ? Math.min(...d.ops.map(o => Number(o.p) || 0)) : 0;
    const desc = d ? [marca, d.d ? 'festa em ' + dataBR(d.d) : '', d.ops && d.ops.length > 1 ? `${d.ops.length} opções a partir de ${brl(menor)}` : (menor ? brl(menor) : ''), 'Toque para ver e reservar'].filter(Boolean).join(' · ') : 'Esse link expirou. Peça um novo para a decoradora.';
    const destino = `${base}/app/?c=${encodeURIComponent(id)}`;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=60');
    return res.status(200).send(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(titulo)}</title>
<meta property="og:type" content="website"><meta property="og:site_name" content="${esc(marca)}">
<meta property="og:title" content="${esc(titulo)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${base}/app/og-orcamento.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:url" content="${base}/o/${esc(id)}"><meta name="twitter:card" content="summary_large_image">
<meta name="robots" content="noindex"><meta name="theme-color" content="#952249">
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#F3F0F1;font:16px system-ui,sans-serif;color:#2a0a17}</style>
</head><body><p>${d ? 'Abrindo o orçamento…' : esc(desc)}</p>
${d ? `<script>location.replace(${JSON.stringify(destino)})</script><noscript><a href="${esc(destino)}">Abrir o orçamento</a></noscript>` : ''}
</body></html>`);
  } catch (e) {
    return res.status(500).json({ ok: false });
  }
}
