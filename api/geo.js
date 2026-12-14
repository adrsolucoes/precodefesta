// Cidade e estado aproximados pelo IP (cabeçalhos que a Vercel já manda). Não guarda nada.
export default function handler(req, res) {
  const h = req.headers;
  let city = '';
  try { city = decodeURIComponent(h['x-vercel-ip-city'] || ''); } catch (e) { city = h['x-vercel-ip-city'] || ''; }
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({
    city,
    uf: String(h['x-vercel-ip-country-region'] || '').toUpperCase(),
    country: String(h['x-vercel-ip-country'] || '').toUpperCase()
  });
}
