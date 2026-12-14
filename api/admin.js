// Suporte manual: liberar, mudar plano, bloquear ou zerar aparelhos de uma compradora.
// https://SEU-DOMINIO/api/admin?key=WEBHOOK_KEY&email=ana@x.com&acao=liberar&plano=completo
// acao: liberar | bloquear | zerar-aparelhos | ver
import { getCompra, setCompra, normEmail } from './_db.js';
export default async function handler(req, res) {
  if (!process.env.WEBHOOK_KEY || req.query.key !== process.env.WEBHOOK_KEY) return res.status(401).json({ ok: false });
  const email = normEmail(req.query.email), acao = req.query.acao || 'ver';
  if (!email) return res.status(400).json({ ok: false, msg: 'Falta o e-mail' });
  try {
    const c = (await getCompra(email)) || { devices: [], plano: 'basico', criado: new Date().toISOString() };
    if (acao === 'liberar') { c.revogado = false; if (req.query.plano) c.plano = req.query.plano; }
    else if (acao === 'bloquear') c.revogado = true;
    else if (acao === 'zerar-aparelhos') c.devices = [];
    if (acao !== 'ver') await setCompra(email, c);
    return res.status(200).json({ ok: true, email, compra: c });
  } catch (e) { return res.status(500).json({ ok: false, erro: String(e.message || e) }); }
}
