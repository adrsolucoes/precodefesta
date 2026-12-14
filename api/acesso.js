// O app chama esta rota com o e-mail da compra. Libera até MAX_APARELHOS aparelhos por compra.
import { getCompra, setCompra, readBody, normEmail, tokenDe } from './_db.js';
const MAX = Number(process.env.MAX_APARELHOS || 3);
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false, msg: 'Use POST' });
  try {
    const b = await readBody(req), email = normEmail(b.email), device = String(b.device || '').slice(0, 64);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return res.status(400).json({ ok: false, msg: 'Digite o e-mail que você usou na compra.' });
    const c = await getCompra(email);
    if (!c) return res.status(404).json({ ok: false, msg: 'Não achei uma compra com esse e-mail. Confira se é o mesmo da compra ou chame o suporte.' });
    if (c.revogado) return res.status(403).json({ ok: false, revogado: true, msg: 'Esse acesso foi cancelado (reembolso). Chame o suporte se for engano.' });
    c.devices = c.devices || [];
    if (device && !c.devices.includes(device)) {
      if (c.devices.length >= MAX) return res.status(403).json({ ok: false, msg: `Esse e-mail já está em ${MAX} aparelhos. Chame o suporte para liberar um novo.` });
      c.devices.push(device); await setCompra(email, c);
    }
    return res.status(200).json({ ok: true, email, tk: tokenDe(email), plano: process.env.PLANO_UNICO === 'nao' ? (c.plano || 'basico') : 'completo' });
  } catch (e) {
    return res.status(500).json({ ok: false, msg: 'Erro no servidor. Tente de novo em instantes.', erro: String(e.message || e) });
  }
}
