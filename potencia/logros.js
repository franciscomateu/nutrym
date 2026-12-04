/* PotencIA — logros (recompensas) y aviso de fin de descanso con la pantalla bloqueada.
   Usa globals de index.html, entreno.js y coach.js. */

/* ====================== LOGROS ====================== */
const BIG_LIFTS = {
  bench: ['Barbell_Bench_Press_-_Medium_Grip', 'Wide-Grip_Barbell_Bench_Press', 'Smith_Machine_Bench_Press'],
  squat: ['Barbell_Squat', 'Barbell_Full_Squat', 'Front_Squat_Clean_Grip', 'Smith_Machine_Squat'],
  dead: ['Barbell_Deadlift', 'Sumo_Deadlift', 'Trap_Bar_Deadlift']
};
// tier: 1 bronce, 2 plata, 3 oro, 4 leyenda
const ACHIEVEMENTS = [
  { id: 'first', icon: '🏁', tier: 1, cat: 'Constancia', title: 'Arrancaste', desc: 'Tu primer entrenamiento en PotencIA', goal: s => [s.sessions, 1] },
  { id: 's10', icon: '🔥', tier: 1, cat: 'Constancia', title: 'Diez de diez', desc: '10 entrenamientos', goal: s => [s.sessions, 10] },
  { id: 's25', icon: '🔥', tier: 2, cat: 'Constancia', title: 'Habitué', desc: '25 entrenamientos', goal: s => [s.sessions, 25] },
  { id: 's50', icon: '🔥', tier: 3, cat: 'Constancia', title: 'Cincuentón', desc: '50 entrenamientos', goal: s => [s.sessions, 50] },
  { id: 's100', icon: '💯', tier: 4, cat: 'Constancia', title: 'Centenario', desc: '100 entrenamientos', goal: s => [s.sessions, 100] },
  { id: 'st2', icon: '📅', tier: 1, cat: 'Constancia', title: 'Dos semanas al hilo', desc: 'Racha de 2 semanas con 2+ días', goal: s => [s.streak, 2] },
  { id: 'st4', icon: '📅', tier: 2, cat: 'Constancia', title: 'Un mes firme', desc: 'Racha de 4 semanas', goal: s => [s.streak, 4] },
  { id: 'st8', icon: '📅', tier: 3, cat: 'Constancia', title: 'Dos meses sin aflojar', desc: 'Racha de 8 semanas', goal: s => [s.streak, 8] },
  { id: 'st12', icon: '👑', tier: 4, cat: 'Constancia', title: 'Trimestre de hierro', desc: 'Racha de 12 semanas', goal: s => [s.streak, 12] },
  { id: 'weekfull', icon: '✅', tier: 2, cat: 'Constancia', title: 'Semana completa', desc: 'Hiciste todos los días de tu rutina en una semana', goal: s => [s.weekFull ? 1 : 0, 1] },
  { id: 'm12', icon: '⚡', tier: 3, cat: 'Constancia', title: 'Mes a full', desc: '12 entrenamientos en 30 días', goal: s => [s.last30, 12] },
  { id: 'pr1', icon: '🏆', tier: 1, cat: 'Fuerza', title: 'Primer récord', desc: 'Superaste una marca tuya', goal: s => [s.prs, 1] },
  { id: 'pr10', icon: '🏆', tier: 2, cat: 'Fuerza', title: 'Coleccionista', desc: '10 récords superados', goal: s => [s.prs, 10] },
  { id: 'pr30', icon: '🏆', tier: 3, cat: 'Fuerza', title: 'Rompe-récords', desc: '30 récords superados', goal: s => [s.prs, 30] },
  { id: 'jump5', icon: '🚀', tier: 2, cat: 'Fuerza', title: 'Gran salto', desc: 'Superaste un récord por 5% o más', goal: s => [s.bestJump >= 5 ? 1 : 0, 1] },
  { id: 'jump10', icon: '🚀', tier: 3, cat: 'Fuerza', title: 'Salto bestial', desc: 'Superaste un récord por 10% o más', goal: s => [s.bestJump >= 10 ? 1 : 0, 1] },
  { id: 'bench1', icon: '🏋️', tier: 3, cat: 'Fuerza', title: 'Club del peso corporal', desc: 'Banca: 1RM estimado ≥ tu peso', goal: s => [s.benchRatio >= 1 ? 1 : 0, 1] },
  { id: 'squat15', icon: '🏋️', tier: 3, cat: 'Fuerza', title: 'Piernas de rugbier', desc: 'Sentadilla: 1RM estimado ≥ 1,5× tu peso', goal: s => [s.squatRatio >= 1.5 ? 1 : 0, 1] },
  { id: 'dead2', icon: '🏋️', tier: 4, cat: 'Fuerza', title: 'Doble peso muerto', desc: 'Peso muerto: 1RM estimado ≥ 2× tu peso', goal: s => [s.deadRatio >= 2 ? 1 : 0, 1] },
  { id: 'v5', icon: '🧱', tier: 1, cat: 'Volumen', title: 'Cinco toneladas', desc: '5.000 kg movidos en una sesión', goal: s => [Math.round(s.bestSessionVol), 5000] },
  { id: 'v10', icon: '🧱', tier: 3, cat: 'Volumen', title: 'Diez toneladas', desc: '10.000 kg en una sesión', goal: s => [Math.round(s.bestSessionVol), 10000] },
  { id: 'v100', icon: '🏗️', tier: 2, cat: 'Volumen', title: '100 toneladas', desc: '100.000 kg acumulados', goal: s => [Math.round(s.totalVol), 100000] },
  { id: 'v500', icon: '🏗️', tier: 4, cat: 'Volumen', title: 'Medio millón', desc: '500.000 kg acumulados', goal: s => [Math.round(s.totalVol), 500000] },
  { id: 'double', icon: '🔄', tier: 1, cat: 'Extra', title: 'Doble turno', desc: 'Gimnasio y deporte el mismo día', goal: s => [s.doubleDays, 1] },
  { id: 'early', icon: '🌅', tier: 1, cat: 'Extra', title: 'Madrugador', desc: 'Entrenaste antes de las 8', goal: s => [s.early ? 1 : 0, 1] },
  { id: 'night', icon: '🌙', tier: 1, cat: 'Extra', title: 'Turno noche', desc: 'Entrenaste después de las 21', goal: s => [s.night ? 1 : 0, 1] },
  { id: 'coach', icon: '💬', tier: 1, cat: 'Extra', title: 'Asesorado', desc: 'Aplicaste un cambio del coach a tu rutina', goal: s => [s.coachApplied ? 1 : 0, 1] }
];
const TIER_NAME = { 1: 'Bronce', 2: 'Plata', 3: 'Oro', 4: 'Leyenda' };

function achievementStats() {
  const logs = state.gym.logs || {};
  const dates = Object.keys(logs).filter(d => (logs[d] || []).length).sort();
  const map = trainingDaysMap();
  const today = todayStr();
  let totalVol = 0, bestSessionVol = 0, prs = 0, bestJump = 0, early = false, night = false;
  const best = {};
  dates.forEach(d => {
    let vol = 0;
    const dayBest = {};
    logs[d].forEach(en => {
      const k = en.exerciseName.toLowerCase();
      en.sets.forEach(st => {
        vol += (Number(st.reps) || 0) * (Number(st.weight) || 0);
        dayBest[k] = Math.max(dayBest[k] || 0, Number(st.weight) || 0);
      });
      if (en.time) { const h = new Date(en.time).getHours(); if (h < 8) early = true; if (h >= 21) night = true; }
    });
    Object.keys(dayBest).forEach(k => {
      const prev = best[k];
      if (prev && dayBest[k] > prev) { prs++; bestJump = Math.max(bestJump, (dayBest[k] / prev - 1) * 100); }
      best[k] = Math.max(prev || 0, dayBest[k]);
    });
    totalVol += vol; bestSessionVol = Math.max(bestSessionVol, vol);
  });
  const kg = lastLoggedWeight();
  const ratio = (ids) => {
    if (!kg || !EXDB) return 0;
    let top = 0;
    dates.forEach(d => logs[d].forEach(en => {
      const ex = matchExercise(en.exerciseName);
      if (!ex || !ids.includes(ex.id)) return;
      en.sets.forEach(st => { if (st.reps <= 12) top = Math.max(top, st.weight * (1 + st.reps / 30)); });
    }));
    return top / kg;
  };
  const r = state.gym.currentRoutine;
  const need = r && r.days ? r.days.length : 0;
  let weekFull = false;
  if (need >= 2) {
    // alguna semana (de las últimas 12) con tantos días de gym como días tiene la rutina
    for (let w = 0; w < 12 && !weekFull; w++) {
      const mon = addDaysStr(getMonday(today), -7 * w);
      let n = 0; for (let j = 0; j < 7; j++) if ((logs[addDaysStr(mon, j)] || []).length) n++;
      if (n >= need) weekFull = true;
    }
  }
  return {
    sessions: dates.length, streak: weeklyStreak(map), weekFull,
    last30: dates.filter(d => d > addDaysStr(today, -30)).length,
    prs, bestJump, totalVol, bestSessionVol, early, night,
    doubleDays: Object.values(map).filter(v => v.includes('g') && v.includes('s')).length,
    benchRatio: ratio(BIG_LIFTS.bench), squatRatio: ratio(BIG_LIFTS.squat), deadRatio: ratio(BIG_LIFTS.dead),
    coachApplied: (state.gym.coachChat || []).some(m => m.applied)
  };
}
let achQueue = [];
function checkAchievements(ctx) {
  if (!state.gym) return;
  if (!state.gym.achievements) state.gym.achievements = {};
  const got = state.gym.achievements;
  const s = achievementStats();
  const fresh = ACHIEVEMENTS.filter(a => !got[a.id] && (() => { const [v, g] = a.goal(s); return v >= g; })());
  if (!fresh.length) return;
  const firstRun = !state.gym.achievementsInit;
  fresh.forEach(a => { got[a.id] = todayStr(); });
  state.gym.achievementsInit = true;
  persistGym();
  if (firstRun && !(ctx && (ctx.set || ctx.session))) {
    // lo que ya tenías ganado de antes no se festeja uno por uno
    toast(`Desbloqueaste ${fresh.length} ${fresh.length === 1 ? 'logro' : 'logros'} con tu historial`);
  } else {
    achQueue.push(...fresh);
    if (achQueue.length === fresh.length) showNextAchievement();
  }
  if (typeof renderAchievements === 'function') renderAchievements();
}
function showNextAchievement() {
  const a = achQueue[0];
  if (!a) return;
  confetti();
  buzz([80, 60, 80, 60, 300]);
  beep(660, 120); setTimeout(() => beep(880, 120), 130); setTimeout(() => beep(1320, 260), 260);
  const ov = document.createElement('div');
  ov.className = 'ach-ov';
  ov.innerHTML = `<div class="ach-card tier${a.tier}">
      <div class="ach-kicker">Logro desbloqueado · ${TIER_NAME[a.tier]}</div>
      <div class="ach-medal tier${a.tier}"><span>${a.icon}</span></div>
      <div class="ach-title">${escapeHtml(a.title)}</div>
      <div class="ach-desc">${escapeHtml(a.desc)}</div>
      <button class="btn big" style="width:100%; margin-top:18px;">${achQueue.length > 1 ? 'Siguiente' : '¡Vamos!'}</button>
    </div>`;
  ov.querySelector('button').onclick = () => { ov.remove(); achQueue.shift(); showNextAchievement(); };
  document.body.appendChild(ov);
}
function renderAchievements() {
  const box = document.getElementById('achievements');
  if (!box) return;
  const got = state.gym.achievements || {};
  const s = achievementStats();
  const n = ACHIEVEMENTS.filter(a => got[a.id]).length;
  const cats = ['Constancia', 'Fuerza', 'Volumen', 'Extra'];
  box.innerHTML = `<div class="ach-head"><b>${n}</b> de ${ACHIEVEMENTS.length} desbloqueados<div class="wk-bar"><div style="width:${Math.round(n / ACHIEVEMENTS.length * 100)}%"></div></div></div>`
    + cats.map(c => `<div class="ach-cat">${c}</div><div class="ach-grid">${ACHIEVEMENTS.filter(a => a.cat === c).map(a => {
      const [v, g] = a.goal(s);
      const on = !!got[a.id];
      const prog = !on && g > 1 ? `<div class="ach-prog"><div style="width:${Math.min(100, Math.round(v / g * 100))}%"></div></div>` : '';
      return `<button class="ach-item ${on ? 'on' : ''}" data-ach="${a.id}"><div class="ach-medal sm tier${a.tier}"><span>${a.icon}</span></div><div class="ach-name">${escapeHtml(a.title)}</div>${prog}</button>`;
    }).join('')}</div>`).join('');
  box.querySelectorAll('[data-ach]').forEach(b => {
    b.onclick = () => {
      const a = ACHIEVEMENTS.find(x => x.id === b.dataset.ach);
      const [v, g] = a.goal(achievementStats());
      const fmt = (x) => x >= 1000 ? Math.round(x).toLocaleString('es-AR') : Math.round(x * 10) / 10;
      openSheet(`<div style="text-align:center;"><div class="ach-medal tier${a.tier}" style="margin:6px auto 12px;${got[a.id] ? '' : 'filter:grayscale(1);opacity:.5'}"><span>${a.icon}</span></div>
        <h4>${escapeHtml(a.title)}</h4><div class="today-sub">${escapeHtml(a.desc)} · ${TIER_NAME[a.tier]}</div>
        <div style="margin-top:12px; font-weight:800;">${got[a.id] ? 'Desbloqueado el ' + fmtLabel(got[a.id]) : (g > 1 ? `Vas ${fmt(v)} de ${fmt(g)}` : 'Todavía no')}</div>
        <button class="btn" style="width:100%; margin-top:16px;" onclick="closeSheet()">Cerrar</button></div>`);
    };
  });
}

/* ====================== AVISO DE FIN DE DESCANSO (pantalla bloqueada) ====================== */
const VAPID_PUBLIC_KEY = 'BArkpWKhXXgSvBOlkgCizD6OxvgzLFBpXZGeLKkhtPPB8Nf5NJKCgRFWH9KEMsHSkRfpVdICESVdhvqpBpDe8wo';
function pushSupported() { return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; }
function isStandalone() { return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true; }
function restAlertsOn() { return !!(state.gym.restAlerts && state.gym.pushSubscription && pushSupported() && Notification.permission === 'granted'); }
function b64ToUint8(b64) {
  const pad = '='.repeat((4 - b64.length % 4) % 4);
  const raw = atob((b64 + pad).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from([...raw].map(c => c.charCodeAt(0)));
}
async function enableRestAlerts() {
  if (!pushSupported()) { toast('Este navegador no permite avisos'); return false; }
  if (/iphone|ipad/i.test(navigator.userAgent) && !isStandalone()) {
    openSheet(`<h4>Primero instalá la app</h4><div class="today-sub">En iPhone los avisos solo funcionan con PotencIA agregada a la pantalla de inicio: Compartir → "Agregar a inicio". Después abrila desde ese ícono y activalos.</div>
      <button class="btn" style="width:100%; margin-top:14px;" onclick="closeSheet()">Entendido</button>`);
    return false;
  }
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') { toast('Sin permiso de notificaciones'); return false; }
  try {
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToUint8(VAPID_PUBLIC_KEY) });
    state.gym.pushSubscription = JSON.parse(JSON.stringify(sub));
    state.gym.restAlerts = true;
    persistGym();
    toast('Listo: te aviso cuando termine el descanso');
    return true;
  } catch (e) { toast('No se pudieron activar los avisos'); return false; }
}
function disableRestAlerts() { state.gym.restAlerts = false; persistGym(); }
async function restAlertSchedule(rest, nextName) {
  if (!restAlertsOn() || !rest) return;
  const id = uid();
  state.gym.activeRest = { id, endsAt: rest.endsAt };
  persistGym();
  try {
    const { data: { session } } = await supabaseClient.auth.getSession();
    await fetch(NUTRIA_URL + '/.netlify/functions/rest-timer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-App-Token': APP_TOKEN, 'Authorization': 'Bearer ' + (session ? session.access_token : '') },
      body: JSON.stringify({ restId: id, delaySec: Math.max(0, Math.round((rest.endsAt - Date.now()) / 1000)), title: 'Descanso terminado ⏱', body: 'Dale: ' + (nextName || 'próxima serie') })
    });
  } catch (e) {}
}
function restAlertCancel() {
  if (state.gym && state.gym.activeRest) { state.gym.activeRest = null; persistGym(); }
}
function restAlertPromptHtml() {
  if (!pushSupported() || restAlertsOn() || state.gym.restAlertsDismissed) return '';
  return `<div class="ra-prompt"><div>Avisarme cuando termine el descanso, aunque bloquee el celu</div>
    <div style="display:flex; gap:6px;"><button class="btn" id="ra-on">Activar</button><button class="wo-ghost" id="ra-no">No</button></div></div>`;
}
function bindRestAlertPrompt() {
  const on = document.getElementById('ra-on'), no = document.getElementById('ra-no');
  if (on) on.onclick = async () => { if (await enableRestAlerts() && WO && WO.rest) restAlertSchedule(WO.rest, (WO.plan[WO.rest.nextIdx] || {}).name); if (WO) renderWorkout(); };
  if (no) no.onclick = () => { state.gym.restAlertsDismissed = true; persistGym(); if (WO) renderWorkout(); };
}
function renderAlertsConfig() {
  const box = document.getElementById('alerts-config');
  if (!box) return;
  const on = restAlertsOn();
  box.innerHTML = `<div class="hint" style="margin-top:0;">Cuando bloqueás el celu durante un descanso, te llega una notificación al terminar.${/iphone|ipad/i.test(navigator.userAgent) ? ' En iPhone necesitás tener la app agregada a inicio.' : ''}</div>
    <button class="btn ${on ? 'secondary' : ''}" id="alerts-toggle" style="margin-top:12px;">${on ? 'Desactivar avisos' : 'Activar avisos de descanso'}</button>`;
  document.getElementById('alerts-toggle').onclick = async () => { if (on) disableRestAlerts(); else { state.gym.restAlertsDismissed = false; await enableRestAlerts(); } renderAlertsConfig(); };
}
