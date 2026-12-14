// Imagens públicas da oferta (banners): GET /api/img?n=checkout  ·  envio protegido pela WEBHOOK_KEY
import { redis, readBody } from './_db.js';
const okN = s => /^[a-z0-9-]{1,40}$/.test(s);
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'content-type');
  if (req.method === 'OPTIONS') return res.status(204).send('');
  try {
    if (req.method === 'POST') {
      const b = await readBody(req);
      if (!process.env.WEBHOOK_KEY || b.key !== process.env.WEBHOOK_KEY || !okN(b.n) || !/^data:image\/(jpeg|png);base64,/.test(b.d || '') || b.d.length > 900000) return res.status(400).json({ ok: false });
      await redis('SET', 'img:pub:' + b.n, b.d);
      return res.status(200).json({ ok: true, url: '/api/img?n=' + b.n });
    }
    const n = String(req.query.n || ''); const d = okN(n) ? await redis('GET', 'img:pub:' + n) : null;
    if (!d) return res.status(404).send('');
    const m = /^data:(image\/\w+);base64,(.*)$/.exec(d);
    res.setHeader('Content-Type', m[1]); res.setHeader('Cache-Control', 'public, max-age=86400');
    return res.status(200).send(Buffer.from(m[2], 'base64'));
  } catch (e) { return res.status(500).send(''); }
}
