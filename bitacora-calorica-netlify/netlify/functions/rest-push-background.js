// Función en segundo plano (hasta 15 min): espera el descanso y, si sigue vigente,
// manda la notificación push a PotencIA. Si el usuario saltó o cambió el descanso,
// gym.activeRest ya no coincide y no se manda nada.
const webpush = require('web-push');
const VAPID_SUBJECT = 'mailto:contacto@nutrym.app';

exports.handler = async (event) => {
  const token = event.headers['x-internal-token'] || event.headers['X-Internal-Token'];
  if (!process.env.APP_TOKEN || token !== process.env.APP_TOKEN) return { statusCode: 401 };
  let job;
  try { job = JSON.parse(event.body || '{}'); } catch (e) { return { statusCode: 400 }; }
  if (!job.userId || !job.restId) return { statusCode: 400 };

  await new Promise(r => setTimeout(r, (Number(job.delaySec) || 0) * 1000));

  const res = await fetch(process.env.SUPABASE_URL + '/rest/v1/user_data?user_id=eq.' + job.userId + '&domain=eq.gym&select=data', {
    headers: { apikey: process.env.SUPABASE_SERVICE_ROLE_KEY, Authorization: 'Bearer ' + process.env.SUPABASE_SERVICE_ROLE_KEY }
  });
  if (!res.ok) return { statusCode: 200 };
  const rows = await res.json();
  const gym = rows[0] && rows[0].data;
  if (!gym || !gym.restAlerts || !gym.pushSubscription || !gym.activeRest || gym.activeRest.id !== job.restId) return { statusCode: 200 };

  webpush.setVapidDetails(VAPID_SUBJECT, process.env.VAPID_PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY);
  try {
    await webpush.sendNotification(gym.pushSubscription, JSON.stringify({ title: job.title, body: job.body, url: '/', tag: 'rest' }), { TTL: 120, urgency: 'high' });
  } catch (e) { /* suscripción vencida: se reactiva desde la app */ }
  return { statusCode: 200 };
};
