// Vitrine online da decoradora: precodefesta.vercel.app/v/nome-da-decoracao
// POST {email, tk, d}  (app) -> {slug}     GET /v/SLUG -> página pública
import { redis, readBody, normEmail, tokenOk, esc } from './_db.js';
const slugify = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'decoracao';
const brl = v => 'R$ ' + Math.round(Number(v) || 0).toLocaleString('pt-BR');
const okImg = s => typeof s === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s) ? s : '';
const okCor = s => /^#[0-9a-f]{6}$/i.test(s || '') ? s : '#952249';
const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
function calendario(oc) {
  const set = new Set(oc || []), hoje = new Date(Date.now() - 3 * 3600e3), out = [];
  for (let m = 0; m < 3; m++) {
    const d0 = new Date(Date.UTC(hoje.getUTCFullYear(), hoje.getUTCMonth() + m, 1)), ano = d0.getUTCFullYear(), mes = d0.getUTCMonth();
    const dias = new Date(Date.UTC(ano, mes + 1, 0)).getUTCDate(), ini = d0.getUTCDay();
    let cel = '<span></span>'.repeat(ini);
    for (let d = 1; d <= dias; d++) {
      const iso = `${ano}-${String(mes + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const passado = iso < hoje.toISOString().slice(0, 10);
      cel += `<span class="${passado ? 'p' : set.has(iso) ? 'o' : 'l'}">${d}</span>`;
    }
    out.push(`<div class="mes"><b>${MES[mes]} ${ano}</b><div class="sem"><i>D</i><i>S</i><i>T</i><i>Q</i><i>Q</i><i>S</i><i>S</i></div><div class="dias">${cel}</div></div>`);
  }
  return out.join('');
}
export default async function handler(req, res) {
  try {
    if (req.method === 'POST') {
      res.setHeader('Cache-Control', 'no-store');
      const b = await readBody(req), email = normEmail(b.email);
      if (!email || !tokenOk(email, b.tk)) return res.status(401).json({ ok: false });
      const d = b.d || {};
      const limpo = {
        n: String(d.n || '').slice(0, 60), c: okCor(d.c), w: String(d.w || '').replace(/\D/g, '').slice(0, 15), ig: String(d.ig || '').replace(/[^\w.@]/g, '').slice(0, 40), ci: String(d.ci || '').slice(0, 60),
        logo: okImg(d.logo), at: String(d.at || '').slice(0, 10),
        kits: (d.kits || []).slice(0, 24).map(k => ({ n: String(k.n || '').slice(0, 60), tp: String(k.tp || '').slice(0, 40), p: Number(k.p) || 0, i: String(k.i || '').slice(0, 220), f: okImg(k.f) })),
        fotos: (d.fotos || []).slice(0, 9).map(f => ({ f: okImg(f.f), t: String(f.t || '').slice(0, 40) })).filter(f => f.f),
        oc: (d.oc || []).filter(x => /^\d{4}-\d{2}-\d{2}$/.test(x)).slice(0, 200)
      };
      const s = JSON.stringify(limpo);
      if (s.length > 950 * 1024) return res.status(413).json({ ok: false });
      let slug = await redis('GET', 'vslug:' + email);
      if (!slug) {
        const base = slugify(limpo.n);
        for (let i = 0; i < 50; i++) { const t = i ? `${base}-${i + 1}` : base; const dono = await redis('GET', 'vown:' + t); if (!dono || dono === email) { slug = t; break; } }
        await redis('SET', 'vslug:' + email, slug); await redis('SET', 'vown:' + slug, email);
      }
      await redis('SET', 'v:' + slug, s);
      return res.status(200).json({ ok: true, slug });
    }
    const slug = String(req.query.s || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
    const v = slug ? await redis('GET', 'v:' + slug) : null;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    if (!v) return res.status(404).send('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><p style="font:16px system-ui;padding:40px;text-align:center">Essa vitrine não existe mais.</p>');
    res.setHeader('Cache-Control', 'public, max-age=60');
    const d = JSON.parse(v), cor = okCor(d.c);
    const wa = t => d.w ? `https://wa.me/${d.w.length <= 11 ? '55' + d.w : d.w}?text=${encodeURIComponent(t)}` : '';
    const menor = d.kits.length ? Math.min(...d.kits.map(k => k.p || 1e9)) : 0;
    const host = req.headers['x-forwarded-host'] || req.headers.host || 'precodefesta.vercel.app';
    return res.status(200).send(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(d.n)} · decoração de festas</title>
<meta property="og:title" content="${esc(d.n)}"><meta property="og:description" content="${esc([d.ci, d.kits.length + ' kits', menor && menor < 1e9 ? 'a partir de ' + brl(menor) : '', 'veja as datas livres'].filter(Boolean).join(' · '))}">
<meta property="og:image" content="https://${esc(host)}/app/og-orcamento.jpg"><meta name="theme-color" content="${cor}">
<style>
*{box-sizing:border-box;margin:0}body{font:16px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#2a0a17;background:#F6F2F3;padding-bottom:96px}
.top{background:linear-gradient(150deg,${cor},#2a0a17);color:#fff;padding:34px 20px 28px;text-align:center}
.lg{width:84px;height:84px;border-radius:22px;object-fit:cover;background:#fff;margin:0 auto 12px;display:block;box-shadow:0 10px 30px -10px rgba(0,0,0,.5)}
h1{font-size:26px;line-height:1.15}.top p{opacity:.85;margin-top:6px;font-size:15px}
.w{max-width:620px;margin:0 auto;padding:0 16px}h2{font-size:20px;margin:28px 0 12px}
.k{background:#fff;border-radius:20px;overflow:hidden;margin-bottom:14px;box-shadow:0 8px 24px -16px rgba(40,8,20,.4)}
.k img{width:100%;aspect-ratio:4/3;object-fit:cover;display:block;background:#eee}.kb{padding:14px 16px}
.kb b{font-size:17px}.kb small{display:block;color:#8a6b77;font-size:13px}.kb p{color:#5a3e49;font-size:14px;margin-top:6px}
.pr{display:flex;justify-content:space-between;align-items:center;margin-top:10px;gap:10px}.pr span{font-weight:700;color:${cor};font-size:17px}
.bt{display:inline-flex;align-items:center;justify-content:center;gap:8px;background:#25D366;color:#fff;text-decoration:none;font-weight:700;border-radius:14px;padding:11px 16px;font-size:15px;white-space:nowrap}
.gal{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.gal figure{position:relative}.gal img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:12px;display:block}
.gal figcaption{position:absolute;left:6px;bottom:6px;background:rgba(0,0,0,.55);color:#fff;font-size:11px;padding:2px 7px;border-radius:99px}
.cal{display:grid;gap:14px}.mes{background:#fff;border-radius:18px;padding:14px}.mes b{text-transform:capitalize;display:block;margin-bottom:8px}
.sem,.dias{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center;font-size:13px}.sem i{font-style:normal;color:#9a7d88;font-size:12px}
.dias span{padding:7px 0;border-radius:10px}.dias .l{background:#eaf7ef;color:#11663a;font-weight:600}.dias .o{background:#f3e3e8;color:#b0889a;text-decoration:line-through}.dias .p{color:#ccc}
.leg{display:flex;gap:14px;font-size:13px;color:#5a3e49;margin-top:8px}.leg i{display:inline-block;width:12px;height:12px;border-radius:4px;margin-right:5px;vertical-align:-1px}
.bar{position:fixed;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));max-width:600px;margin:0 auto;background:rgba(255,255,255,.78);backdrop-filter:blur(20px) saturate(180%);-webkit-backdrop-filter:blur(20px) saturate(180%);border:1px solid rgba(255,255,255,.85);border-radius:22px;padding:9px 9px 9px 16px;display:flex;align-items:center;gap:10px;box-shadow:0 18px 40px -12px rgba(20,17,13,.35)}
.bar div{flex:1;min-width:0;font-size:13px;color:#5a3e49}.bar b{display:block;color:#2a0a17;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ft{text-align:center;color:#9a7d88;font-size:12px;margin:30px 0 10px}
</style></head><body>
<div class="top">${d.logo ? `<img class="lg" src="${d.logo}" alt="">` : ''}<h1>${esc(d.n)}</h1><p>${esc([d.ci, d.ig ? '@' + d.ig.replace(/^@/, '') : ''].filter(Boolean).join(' · '))}</p></div>
<div class="w">
${d.kits.length ? `<h2>Kits e decorações</h2>${d.kits.map(k => `<div class="k">${k.f ? `<img src="${k.f}" alt="${esc(k.n)}" loading="lazy">` : ''}<div class="kb"><b>${esc(k.n)}</b>${k.tp ? `<small>${esc(k.tp)}</small>` : ''}${k.i ? `<p>${esc(k.i)}</p>` : ''}<div class="pr"><span>${k.p ? 'a partir de ' + brl(k.p) : 'sob consulta'}</span>${d.w ? `<a class="bt" href="${wa(`Oi! Vi na sua vitrine o ${k.n} e quero um orçamento.`)}">Quero esse</a>` : ''}</div></div></div>`).join('')}` : ''}
${d.fotos.length ? `<h2>Festas que já fizemos</h2><div class="gal">${d.fotos.map(f => `<figure><img src="${f.f}" alt="${esc(f.t)}" loading="lazy">${f.t ? `<figcaption>${esc(f.t)}</figcaption>` : ''}</figure>`).join('')}</div>` : ''}
<h2>Datas livres</h2><div class="cal">${calendario(d.oc)}</div><div class="leg"><span><i style="background:#eaf7ef"></i>Livre</span><span><i style="background:#f3e3e8"></i>Já reservada</span></div>
<p class="ft">Atualizado em ${esc((d.at || '').split('-').reverse().join('/'))} · feito com o app Preço de Festa</p>
</div>
${d.w ? `<div class="bar"><div><b>${esc(d.n)}</b>Peça seu orçamento pelo WhatsApp</div><a class="bt" href="${wa('Oi! Vi a sua vitrine e quero um orçamento.')}">Chamar</a></div>` : ''}
</body></html>`);
  } catch (e) { return res.status(500).send('erro'); }
}
