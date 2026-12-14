// Webhook da Wiapy. Cadastre na Wiapy a URL:  https://SEU-DOMINIO/api/wiapy?key=SUA_CHAVE
// Variáveis: WEBHOOK_KEY (a mesma chave da URL), PALAVRA_COMPLETO (opcional, padrão "complet")
// Compra aprovada libera o e-mail; reembolso/chargeback/cancelamento bloqueia.
import { getCompra, setCompra, readBody, normEmail } from './_db.js';
function walk(o, f, path = '') { if (o && typeof o === 'object') for (const k in o) { f(k, o[k], path + '.' + k); walk(o[k], f, path + '.' + k); } }
export function parse(body) {
  let email = '', status = '', textos = [];
  walk(body, (k, v, p) => {
    if (typeof v !== 'string') return;
    if (!email && /mail/i.test(k) && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.trim()) && !/produtor|seller|vendedor|owner/i.test(p)) email = v.trim();
    if (!status && /^(status|event|evento|type|tipo)$/i.test(k)) status = v;
    if (/name|nome|title|titulo|produto|product|offer|oferta/i.test(k)) textos.push(v);
  });
  const s = status.toLowerCase();
  const neg = /refund|reembols|chargeback|cancel|estorn|recus|refused|denied/.test(s);
  const pos = /approv|aprov|paid|pago|complet|success|sucesso|confirm/.test(s);
  const palavra = (process.env.PALAVRA_COMPLETO || 'complet').toLowerCase();
  const completo = textos.some(t => t.toLowerCase().includes(palavra));
  return { email: normEmail(email), status: s, neg, pos, completo };
}
export default async function handler(req, res) {
  if (!process.env.WEBHOOK_KEY || req.query.key !== process.env.WEBHOOK_KEY) return res.status(401).json({ ok: false });
  try {
    const p = parse(await readBody(req));
    if (!p.email) return res.status(200).json({ ok: true, ignorado: 'sem e-mail' });
    const c = (await getCompra(p.email)) || { devices: [], plano: 'completo', criado: new Date().toISOString() };
    if (p.neg) { c.revogado = true; c.revogadoEm = new Date().toISOString(); }
    else if (p.pos || !p.status) { c.revogado = false; if (p.completo) c.plano = 'completo'; c.atualizado = new Date().toISOString(); }
    else return res.status(200).json({ ok: true, ignorado: 'status ' + p.status });
    await setCompra(p.email, c);
    return res.status(200).json({ ok: true, email: p.email, plano: c.plano, revogado: !!c.revogado });
  } catch (e) { return res.status(500).json({ ok: false, erro: String(e.message || e) }); }
}
