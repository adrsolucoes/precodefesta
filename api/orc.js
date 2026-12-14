// Link do orçamento: registra quando a cliente abre e quando aprova.
// POST /api/orc  {lk, ev:'abriu'|'aprovou', op, tot, ad}   (chamado pela página da cliente)
// GET  /api/orc?lk=a,b,c                                   (chamado pelo app da decoradora)
// O código do link (lk) é aleatório e só existe no orçamento enviado. Nenhum dado pessoal é guardado aqui.
import { redis, readBody } from './_db.js';
import { avisa } from './_push.js';
const okLk = s => /^[a-z0-9]{8,64}$/i.test(s);
const DIAS = 180;
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') {
      const lks = String(req.query.lk || '').split(',').filter(okLk).slice(0, 60);
      const d = {};
      for (const lk of lks) {
        const h = await redis('HGETALL', 'orc:' + lk);
        if (!h || !h.length) continue;
        const o = {};
        for (let i = 0; i < h.length; i += 2) o[h[i]] = h[i + 1];
        d[lk] = { abriu: o.abriu || '', ult: o.ult || '', n: Number(o.n || 0), aprovou: o.aprovou || '', op: o.op || '', tot: Number(o.tot || 0), ad: o.ad || '' };
      }
      return res.status(200).json({ ok: true, d });
    }
    const b = await readBody(req), lk = String(b.lk || ''), ev = String(b.ev || '');
    if (!okLk(lk) || !['abriu', 'aprovou'].includes(ev)) return res.status(200).json({ ok: false });
    const k = 'orc:' + lk, agora = new Date().toISOString();
    if (ev === 'abriu') {
      await redis('HSETNX', k, 'abriu', agora);
      await redis('HINCRBY', k, 'n', 1);
      await redis('HSET', k, 'ult', agora);
    } else {
      await redis('HSET', k, 'aprovou', agora, 'op', String(b.op || '').slice(0, 80), 'tot', String(Number(b.tot) || 0), 'ad', String(b.ad || '').slice(0, 200));
    }
    await redis('EXPIRE', k, 60 * 60 * 24 * DIAS);
    // aviso no celular da decoradora (só na 1ª abertura e na aprovação)
    try {
      const dona = await redis('GET', 'lkown:' + lk);
      const nome = String(b.cl || 'A cliente').slice(0, 40);
      if (dona && ev === 'aprovou') await avisa(dona, { t: `${nome} aprovou o orçamento!`, b: `${String(b.op || 'Opção escolhida').slice(0, 60)}${Number(b.tot) ? ' · R$ ' + Number(b.tot).toLocaleString('pt-BR') : ''}. Confirme o sinal e feche a data.`, u: '/app/#orcamentos' });
      else if (dona && ev === 'abriu' && Number(await redis('HGET', k, 'n')) === 1) await avisa(dona, { t: `${nome} abriu o orçamento`, b: 'Ela está vendo agora. Bom momento para ficar de olho no WhatsApp.', u: '/app/#orcamentos' });
    } catch (e) {}
    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(200).json({ ok: false });
  }
}
