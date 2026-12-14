// Envia aviso no celular da decoradora (Web Push). Variáveis: VAPID_PUBLIC, VAPID_PRIVATE.
import webpush from 'web-push';
import { redis } from './_db.js';
let pronto = false;
function prepara() {
  if (pronto) return true;
  const pub = process.env.VAPID_PUBLIC, pri = process.env.VAPID_PRIVATE;
  if (!pub || !pri) return false;
  webpush.setVapidDetails('mailto:adrsolucoes91@gmail.com', pub, pri);
  return (pronto = true);
}
export async function avisa(email, payload) {
  if (!email || !prepara()) return 0;
  const subs = (await redis('SMEMBERS', 'push:' + email)) || [];
  let n = 0;
  await Promise.all(subs.map(async s => {
    try { await webpush.sendNotification(JSON.parse(s), JSON.stringify(payload), { TTL: 60 * 60 * 24 }); n++; }
    catch (e) { if (e && (e.statusCode === 404 || e.statusCode === 410)) await redis('SREM', 'push:' + email, s); }
  }));
  return n;
}
