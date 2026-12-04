// PotencIA: programa el aviso de "descanso terminado". Valida la sesión y le pasa el trabajo
// a la función en segundo plano (que espera el tiempo del descanso y manda la notificación).
async function getSupabaseUser(authHeader) {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const res = await fetch(process.env.SUPABASE_URL + '/auth/v1/user', {
    headers: { 'Authorization': authHeader, 'apikey': process.env.SUPABASE_SERVICE_ROLE_KEY }
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data && data.id ? data : null;
}

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, X-App-Token, Authorization',
    'Access-Control-Allow-Methods': 'POST, OPTIONS'
  };
  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers, body: '' };
  if (event.httpMethod !== 'POST') return { statusCode: 405, headers, body: '' };
  const token = event.headers['x-app-token'] || event.headers['X-App-Token'];
  if (!process.env.APP_TOKEN || token !== process.env.APP_TOKEN) return { statusCode: 401, headers, body: '' };
  const user = await getSupabaseUser(event.headers['authorization'] || event.headers['Authorization']);
  if (!user) return { statusCode: 401, headers, body: '' };
  let p;
  try { p = JSON.parse(event.body || '{}'); } catch (e) { return { statusCode: 400, headers, body: '' }; }
  const job = {
    userId: user.id,
    restId: String(p.restId || '').slice(0, 40),
    delaySec: Math.min(Math.max(Number(p.delaySec) || 0, 0), 840),
    title: String(p.title || 'Descanso terminado').slice(0, 80),
    body: String(p.body || '').slice(0, 140)
  };
  const base = process.env.URL || 'https://nutrym.netlify.app';
  try {
    await fetch(base + '/.netlify/functions/rest-push-background', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Internal-Token': process.env.APP_TOKEN },
      body: JSON.stringify(job)
    });
  } catch (e) {
    return { statusCode: 502, headers, body: JSON.stringify({ error: 'No se pudo programar el aviso' }) };
  }
  return { statusCode: 200, headers, body: JSON.stringify({ ok: true }) };
};
