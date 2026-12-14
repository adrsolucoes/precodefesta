// Cópia na nuvem dos dados do app (kits, peças, orçamentos, clientes) e das fotos.
// Só a dona da compra mexe: precisa do e-mail + a chave (tk) que /api/acesso devolve.
// POST {email, tk, op:'put', data, at}   salva os dados
// POST {email, tk, op:'get'}             devolve {data, at, imgs:[chaves]}
// POST {email, tk, op:'img', k, v}       salva uma foto (data URL comprimida)
// POST {email, tk, op:'getimg', k}       devolve uma foto
// POST {email, tk, op:'imgdel', k}       apaga uma foto
import { redis, readBody, normEmail, tokenOk } from './_db.js';
const MAX_DADOS = 900 * 1024, MAX_IMG = 600 * 1024;
const okK = k => /^[A-Za-z0-9:_.-]{1,80}$/.test(k);
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  try {
    const b = await readBody(req), email = normEmail(b.email), op = String(b.op || '');
    if (!email || !tokenOk(email, b.tk)) return res.status(401).json({ ok: false, msg: 'Entre de novo com o e-mail da compra.' });
    const kd = 'dados:' + email, ki = 'img:' + email;
    if (op === 'put') {
      const s = JSON.stringify(b.data || null);
      if (s.length > MAX_DADOS) return res.status(413).json({ ok: false, msg: 'Dados grandes demais para a nuvem.' });
      const at = Number(b.at) || Date.now();
      await redis('SET', kd, JSON.stringify({ at, data: b.data }));
      return res.status(200).json({ ok: true, at });
    }
    if (op === 'get') {
      const v = await redis('GET', kd), imgs = await redis('HKEYS', ki);
      const d = v ? JSON.parse(v) : null;
      return res.status(200).json({ ok: true, at: d ? d.at : 0, data: d ? d.data : null, imgs: imgs || [] });
    }
    if (op === 'img') {
      const k = String(b.k || ''), v = String(b.v || '');
      if (!okK(k) || !(v.startsWith('{') || v.startsWith('data:image/')) || v.length > MAX_IMG) return res.status(400).json({ ok: false });
      await redis('HSET', ki, k, v);
      return res.status(200).json({ ok: true });
    }
    if (op === 'getimg') {
      const k = String(b.k || '');
      if (!okK(k)) return res.status(400).json({ ok: false });
      return res.status(200).json({ ok: true, v: (await redis('HGET', ki, k)) || '' });
    }
    if (op === 'imgdel') {
      const k = String(b.k || '');
      if (okK(k)) await redis('HDEL', ki, k);
      return res.status(200).json({ ok: true });
    }
    return res.status(400).json({ ok: false });
  } catch (e) {
    return res.status(500).json({ ok: false, msg: 'Erro no servidor.', erro: String(e.message || e) });
  }
}
