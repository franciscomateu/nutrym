/* PotencIA — base de ejercicios con fotos, modo entrenamiento con timer, y extras de progreso.
   Depende de globals de index.html: state, persistGym, todayStr, addDaysStr, getMonday, fmtLabel, uid,
   escapeHtml, callAiFunction, suggestNextWeight, getLastEntryFor, isNewPR, renderAll, selectedDate. */

/* ====================== BASE DE EJERCICIOS (free-exercise-db, dominio público) ====================== */
const EXDB_COMMIT = 'f00c92c7dcf1216a928a52c3706c7ce8e2f71ed5';
const EXDB_MEDIA = 'https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@' + EXDB_COMMIT + '/exercises/';
let EXDB = null;            // { exercises: [...], muscles: {en: es}, equipment: {...} }
let EXDB_BY_ID = {};
let exdbPromise = null;

function exImg(ex, i) { return ex && ex.img && ex.img[i] ? EXDB_MEDIA + ex.img[i] : null; }
function exName(ex) { return ex ? (ex.es || ex.en) : ''; }
function muscleEs(m) { return (EXDB && EXDB.muscles[m]) || m; }
function normTxt(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}
function loadExDb() {
  if (exdbPromise) return exdbPromise;
  exdbPromise = fetch('/ejercicios.json').then(r => r.json()).then(d => {
    EXDB = d;
    d.exercises.forEach(ex => {
      EXDB_BY_ID[ex.id] = ex;
      ex._es = normTxt(ex.es || '');
      ex._en = normTxt(ex.en);
    });
    return d;
  }).catch(() => { exdbPromise = null; return null; });
  return exdbPromise;
}

// Nombres que ya usás en la app → ejercicio de la base
const EX_ALIAS = {
  'sentadilla': 'Barbell_Squat', 'press de banca': 'Barbell_Bench_Press_-_Medium_Grip', 'press banca': 'Barbell_Bench_Press_-_Medium_Grip',
  'peso muerto': 'Barbell_Deadlift', 'zancadas': 'Dumbbell_Lunges', 'estocadas': 'Dumbbell_Lunges', 'hip thrust': 'Barbell_Hip_Thrust',
  'elevacion de talones': 'Standing_Calf_Raises', 'gemelos': 'Standing_Calf_Raises', 'press inclinado con mancuernas': 'Incline_Dumbbell_Press',
  'aperturas con mancuernas': 'Dumbbell_Flyes', 'remo con barra': 'Bent_Over_Barbell_Row', 'dominadas': 'Pullups',
  'jalon al pecho': 'Full_Range-Of-Motion_Lat_Pulldown', 'remo con mancuerna': 'One-Arm_Dumbbell_Row', 'press militar': 'Standing_Military_Press',
  'elevaciones laterales': 'Side_Lateral_Raise', 'pajaros deltoide posterior': 'Reverse_Flyes', 'pajaros': 'Reverse_Flyes',
  'curl de biceps': 'Barbell_Curl', 'press frances': 'Lying_Triceps_Press', 'fondos en paralelas': 'Dips_-_Triceps_Version',
  'plancha': 'Plank', 'abdominales en polea': 'Cable_Crunch', 'press plano': 'Barbell_Bench_Press_-_Medium_Grip',
  'sentadilla bulgara': 'Split_Squat_with_Dumbbells', 'face pull': 'Face_Pull', 'remo en polea': 'Seated_Cable_Rows',
  'prensa': 'Leg_Press', 'sillon de cuadriceps': 'Leg_Extensions', 'camilla de femorales': 'Lying_Leg_Curls', 'curl femoral': 'Lying_Leg_Curls'
};
// Palabras en español → inglés, para buscar en la base cuando el nombre no está traducido
const EX_TERMS = {
  sentadilla: 'squat', sentadillas: 'squat', banca: 'bench', press: 'press', mancuerna: 'dumbbell', mancuernas: 'dumbbell', barra: 'barbell',
  remo: 'row', dominada: 'pullups pull up chin', dominadas: 'pullups pull up chin', jalon: 'pulldown', curl: 'curl', biceps: 'biceps bicep',
  triceps: 'triceps tricep', muerto: 'deadlift', estocada: 'lunge', estocadas: 'lunge', zancada: 'lunge', zancadas: 'lunge', fondos: 'dips dip',
  polea: 'cable', hombro: 'shoulder', hombros: 'shoulder', lateral: 'lateral', laterales: 'lateral', elevacion: 'raise', elevaciones: 'raise',
  abdominales: 'crunch ab', abdominal: 'crunch ab', plancha: 'plank', gemelos: 'calf', talones: 'calf', prensa: 'leg press', extension: 'extension',
  femoral: 'leg curl hamstring', femorales: 'leg curl hamstring', inclinado: 'incline', inclinada: 'incline', declinado: 'decline', aperturas: 'flyes fly',
  militar: 'military', maquina: 'machine', martillo: 'hammer', pecho: 'chest', espalda: 'back', frances: 'lying triceps skullcrusher',
  encogimientos: 'shrug', pullover: 'pullover', cajon: 'box', salto: 'jump', soga: 'rope', cuadriceps: 'leg extensions quadriceps', gluteo: 'glute',
  gluteos: 'glute', patada: 'kickback', rusa: 'kettlebell', frontal: 'front', sentado: 'seated', parado: 'standing', pie: 'standing',
  agarre: 'grip', plano: 'bench flat', plana: 'bench flat', vuelos: 'lateral raise', cerrado: 'close', ancho: 'wide', supino: 'underhand reverse', menton: 'upright', posterior: 'rear', concentrado: 'concentration',
  predicador: 'preacher', scott: 'preacher', rumano: 'romanian', sumo: 'sumo', bulgara: 'split', hack: 'hack', smith: 'smith', arnold: 'arnold',
  flexiones: 'pushups push up', lumbares: 'hyperextensions back', giros: 'twist', rueda: 'ab roller'
};
const MODIFIERS = ['inclinado', 'inclinadas', 'declinado', 'declinadas', 'declinados', 'sentado', 'pie', 'cerrado', 'ancho', 'sumo', 'frontal', 'invertido', 'smith', 'maquina', 'polea', 'supino', 'trineo', 'landmine', 'apoyo'];
const POPULAR = new Set(Object.values(EX_ALIAS));
const STOP = new Set(['de', 'con', 'en', 'al', 'a', 'la', 'el', 'los', 'las', 'del', 'y', 'para', 'por', 'x']);

function scoreExercise(qTokens, qEn, ex) {
  if (!qTokens.length) return 0;
  const esT = ex._es ? ex._es.split(' ') : [];
  const enT = ex._en.split(' ');
  let s = 0;
  qTokens.forEach(t => { if (esT.includes(t)) s += 2; else if (esT.some(w => w.startsWith(t) && t.length > 3)) s += 1.2; });
  qEn.forEach(t => { if (enT.some(w => w === t || (t.length > 3 && w.startsWith(t)))) s += 1; });
  // penalizar nombres larguísimos (variantes raras) y premiar los traducidos
  // variantes que el nombre buscado no pidió (inclinado, máquina, Smith…) bajan puntos
  MODIFIERS.forEach(m => { if (esT.includes(m) && !qTokens.includes(m)) s -= 0.6; });
  const len = (ex._es ? esT : enT).filter(w => !STOP.has(w)).length;
  s -= Math.max(0, len - qTokens.length) * 0.15;
  if (ex.es) s += 0.4;
  if (POPULAR.has(ex.id)) s += 0.5; // los clásicos de gimnasio primero
  return s / (qTokens.length * 2);
}
function searchExercises(query, muscle, limit) {
  if (!EXDB) return [];
  const q = normTxt(query);
  const qTokens = q.split(' ').filter(t => t && !STOP.has(t));
  const qEn = qTokens.flatMap(t => (EX_TERMS[t] || t).split(' '));
  let list = EXDB.exercises;
  if (muscle) list = list.filter(ex => ex.m.includes(muscle));
  if (!qTokens.length) return list.slice(0, limit || 60);
  return list.map(ex => ({ ex, s: scoreExercise(qTokens, qEn, ex) }))
    .filter(x => x.s > 0.2).sort((a, b) => b.s - a.s).slice(0, limit || 60).map(x => x.ex);
}
function exMeta(name) {
  if (!state.gym.exerciseMeta) state.gym.exerciseMeta = {};
  return state.gym.exerciseMeta[normTxt(name)] || {};
}
function setExMeta(name, patch) {
  if (!state.gym.exerciseMeta) state.gym.exerciseMeta = {};
  const k = normTxt(name);
  state.gym.exerciseMeta[k] = { ...(state.gym.exerciseMeta[k] || {}), ...patch };
  persistGym();
}
// Devuelve el ejercicio de la base que corresponde a un nombre que usás vos (o null)
function matchExercise(name) {
  if (!EXDB || !name) return null;
  const meta = exMeta(name);
  if (meta.dbId === '') return null;                // elegiste "sin ilustración"
  if (meta.dbId && EXDB_BY_ID[meta.dbId]) return EXDB_BY_ID[meta.dbId];
  const n = normTxt(name);
  const exact = EXDB.exercises.find(ex => ex._es === n);
  if (exact) return exact;
  if (EX_ALIAS[n] && EXDB_BY_ID[EX_ALIAS[n]]) return EXDB_BY_ID[EX_ALIAS[n]];
  const best = searchExercises(name, null, 1)[0];
  if (!best) return null;
  const qTokens = n.split(' ').filter(t => t && !STOP.has(t));
  const qEn = qTokens.flatMap(t => (EX_TERMS[t] || t).split(' '));
  return scoreExercise(qTokens, qEn, best) >= 0.55 ? best : null;
}

// Descanso sugerido según el tipo de ejercicio (editable por ejercicio)
function defaultRest(ex) {
  if (!ex) return 90;
  if (['powerlifting', 'olympic weightlifting', 'strongman'].includes(ex.cat)) return 180;
  if (ex.cat === 'cardio' || ex.cat === 'plyometrics') return 60;
  if (ex.m.includes('abdominals') || ex.m.includes('calves') || ex.m.includes('forearms')) return 45;
  const heavy = ['quadriceps', 'hamstrings', 'glutes', 'lower back', 'chest', 'lats', 'middle back'];
  if (ex.mech === 'compound' && (ex.eq === 'barbell' || ex.m.some(m => heavy.includes(m)))) return ex.eq === 'barbell' ? 150 : 120;
  if (ex.mech === 'compound') return 105;
  return 75;
}
function restFor(name, ex) {
  const meta = exMeta(name);
  return meta.restSec || defaultRest(ex || matchExercise(name));
}
function fmtSec(s) {
  s = Math.max(0, Math.round(s));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}
function groupForMuscles(m) {
  const g = { chest: 'Pecho', lats: 'Espalda', 'middle back': 'Espalda', 'lower back': 'Espalda', traps: 'Espalda', shoulders: 'Hombros',
    biceps: 'Brazos', triceps: 'Brazos', forearms: 'Brazos', abdominals: 'Core', quadriceps: 'Piernas', hamstrings: 'Piernas', glutes: 'Piernas',
    calves: 'Piernas', adductors: 'Piernas', abductors: 'Piernas', neck: 'Otro' };
  return g[(m || [])[0]] || 'Otro';
}
// Calorías estimadas de un ejercicio (MET × peso × tiempo, incluyendo descansos)
function estimateExKcal(name, sets) {
  const ex = matchExercise(name);
  let met = 5;
  if (ex) {
    if (ex.cat === 'cardio' || ex.cat === 'plyometrics') met = 8;
    else if (ex.m.includes('abdominals')) met = 3.8;
    else if (ex.mech === 'compound') met = (ex.eq === 'barbell' || ex.m.some(m => ['quadriceps', 'glutes', 'hamstrings'].includes(m))) ? 6 : 5;
    else met = 3.5;
  }
  const kg = (typeof lastLoggedWeight === 'function' && lastLoggedWeight()) || 80;
  const secs = (Number(sets) || 3) * (45 + restFor(name, ex));
  return Math.round(met * kg * secs / 3600);
}
function musclesText(name) {
  const ex = matchExercise(name);
  return ex ? ex.m.map(muscleEs).join(' · ') : '';
}
// Figura chica (frente + espalda) con los músculos del ejercicio marcados
function miniBodySvg(ex, h) {
  if (!ex) return '';
  const t = {};
  ex.s.forEach(m => { t[m] = 4; });
  ex.m.forEach(m => { t[m] = 12; });
  const one = (list) => `<svg viewBox="0 0 120 235" style="height:${h || 70}px;width:auto">${mmSilhouette()}${mmShapes(list, t)}</svg>`;
  return `<div class="mini-body">${one(MM_FRONT)}${one(MM_BACK)}</div>`;
}
function thumbHtml(name, cls) {
  const ex = matchExercise(name);
  const src = exImg(ex, 0);
  return src ? `<img class="${cls || 'ex-thumb'}" src="${src}" loading="lazy" alt="">` : `<div class="${cls || 'ex-thumb'} thumb-ph">◆</div>`;
}

/* ====================== SONIDO, VIBRACIÓN, PANTALLA ENCENDIDA ====================== */
let audioCtx = null;
function beep(freq, ms, vol) {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = 'sine'; o.frequency.value = freq || 880;
    g.gain.value = vol || 0.15;
    o.connect(g); g.connect(audioCtx.destination);
    o.start(); g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + (ms || 150) / 1000);
    o.stop(audioCtx.currentTime + (ms || 150) / 1000 + 0.02);
  } catch (e) {}
}
function buzz(pattern) { try { if (navigator.vibrate) navigator.vibrate(pattern); } catch (e) {} }
let wakeLock = null;
async function keepAwake(on) {
  try {
    if (on && 'wakeLock' in navigator && !wakeLock) {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; });
    } else if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; }
  } catch (e) {}
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && WO) { keepAwake(true); renderWorkout(); }
});

/* ====================== MODO ENTRENAMIENTO ====================== */
const WO_KEY = 'pot_workout';
let WO = null;          // sesión en curso (se guarda en el teléfono para sobrevivir a cierres)
let woTicker = null;
let woRestCued = {};

function saveWO() { try { if (WO) localStorage.setItem(WO_KEY, JSON.stringify(WO)); else localStorage.removeItem(WO_KEY); } catch (e) {} }
function restoreWO() {
  try { const raw = localStorage.getItem(WO_KEY); if (raw) WO = JSON.parse(raw); } catch (e) { WO = null; }
  if (WO && WO.date !== todayStr() && Date.now() - WO.startedAt > 12 * 3600e3) { WO = null; saveWO(); }
}

function planItem(name, sets, reps, note) {
  const ex = matchExercise(name);
  return { name, sets: Number(sets) || 3, reps: reps || '8-12', note: note || '', dbId: ex ? ex.id : null };
}
function startWorkout(plan, label) {
  if (audioCtx === null) beep(1, 1, 0.0001); // desbloquea el audio en iOS con el toque del usuario
  WO = { startedAt: Date.now(), date: todayStr(), label: label || 'Entrenamiento libre', plan, idx: 0, done: {}, entryIds: {},
    rest: null, prs: [], view: plan.length ? 'set' : 'empty', input: {} };
  saveWO();
  keepAwake(true);
  openWorkoutUI();
}
function openWorkoutUI() {
  let el = document.getElementById('wo');
  if (!el) { el = document.createElement('div'); el.id = 'wo'; el.className = 'wo'; document.body.appendChild(el); }
  document.body.style.overflow = 'hidden';
  const mini = document.getElementById('wo-mini'); if (mini) mini.remove();
  renderWorkout();
  clearInterval(woTicker);
  woTicker = setInterval(tickWorkout, 250);
}
function closeWorkoutUI() {
  clearInterval(woTicker);
  const el = document.getElementById('wo'); if (el) el.remove();
  document.body.style.overflow = '';
  keepAwake(false);
  renderMiniBar();
}
function curItem() { return WO.plan[WO.idx]; }
function curEx() { const it = curItem(); return it && it.dbId ? EXDB_BY_ID[it.dbId] : null; }
function setsDone(i) { return WO.done[i] || 0; }
function defaultInputs(it) {
  // peso sugerido por la progresión, o el último usado; reps = tope inferior del rango
  const sug = suggestNextWeight(it.name, it.reps);
  const last = getLastEntryFor(it.name);
  const todayEntry = WO.entryIds[WO.idx] && (state.gym.logs[WO.date] || []).find(e => e.id === WO.entryIds[WO.idx]);
  const lastSetToday = todayEntry && todayEntry.sets[todayEntry.sets.length - 1];
  const nums = String(it.reps).match(/\d+/g);
  const reps = lastSetToday ? lastSetToday.reps : (nums ? Number(nums[0]) : 10);
  const weight = lastSetToday ? lastSetToday.weight : (sug ? sug.weight : (last && last.entry.sets.length ? Math.max(...last.entry.sets.map(s => s.weight)) : 0));
  return { weight, reps, hint: sug ? sug.message : (last ? `Última vez: ${last.entry.sets.map(s => s.reps + 'x' + s.weight).join(' · ')}` : 'Primera vez: arrancá liviano y cuidá la técnica.') };
}
function woInputs() {
  const k = WO.idx + ':' + setsDone(WO.idx);
  if (!WO.input[k]) { WO.input = {}; WO.input[k] = defaultInputs(curItem()); }
  return WO.input[k];
}

function logSet(weight, reps) {
  const it = curItem();
  const date = WO.date;
  if (!state.gym.logs[date]) state.gym.logs[date] = [];
  const prevBest = !isNewPR(it.name, weight, date) ? null : weight;
  const todayBest = (state.gym.logs[date] || []).filter(e => e.exerciseName.toLowerCase() === it.name.toLowerCase())
    .flatMap(e => e.sets).reduce((m, s) => Math.max(m, s.weight), 0);
  let entry = WO.entryIds[WO.idx] && state.gym.logs[date].find(e => e.id === WO.entryIds[WO.idx]);
  if (!entry) {
    const ex = curEx();
    const known = state.gym.exercises.find(e => e.name.toLowerCase() === it.name.toLowerCase());
    if (!known) state.gym.exercises.push({ id: uid(), name: it.name, group: groupForMuscles(ex && ex.m) });
    entry = { id: uid(), exerciseName: it.name, group: known ? known.group : groupForMuscles(ex && ex.m), sets: [], note: '', time: new Date().toISOString(), fromWorkout: true };
    state.gym.logs[date].push(entry);
    WO.entryIds[WO.idx] = entry.id;
  }
  entry.sets.push({ reps, weight });
  entry.caloriesBurned = null; // se recalcula al terminar
  WO.done[WO.idx] = setsDone(WO.idx) + 1;
  persistGym();
  if (prevBest != null && weight > todayBest) {
    WO.prs = WO.prs.filter(p => p.name !== it.name).concat([{ name: it.name, weight, reps }]);
    celebratePR(it.name, weight, reps);
  }
  if (typeof checkAchievements === 'function') checkAchievements({ set: { name: it.name, weight, reps } });
}
function afterSet() {
  const it = curItem();
  const finishedEx = setsDone(WO.idx) >= it.sets;
  const lastEx = WO.idx >= WO.plan.length - 1;
  if (finishedEx && lastEx) { WO.view = 'done'; WO.rest = null; restAlertCancel(); }
  else {
    const secs = restFor(it.name, curEx());
    WO.rest = { endsAt: Date.now() + secs * 1000, total: secs, nextIdx: finishedEx ? WO.idx + 1 : WO.idx };
    woRestCued = {};
    restAlertSchedule(WO.rest, finishedEx ? WO.plan[WO.idx + 1].name : it.name);
    WO.view = 'rest';
  }
  saveWO(); renderWorkout();
}
function endRest() {
  if (!WO.rest) return;
  restAlertCancel();
  WO.idx = WO.rest.nextIdx; WO.rest = null; WO.view = 'set';
  saveWO(); renderWorkout();
}
function adjustRest(delta) {
  if (!WO.rest) return;
  const it = curItem();
  WO.rest.endsAt += delta * 1000;
  WO.rest.total = Math.max(15, WO.rest.total + delta);
  restAlertSchedule(WO.rest, WO.rest.nextIdx === WO.idx ? it.name : WO.plan[WO.rest.nextIdx].name);
  // queda guardado como descanso de este ejercicio para la próxima
  setExMeta(it.name, { restSec: Math.max(15, Math.min(600, restFor(it.name, curEx()) + delta)) });
  woRestCued = {};
  saveWO(); renderWorkout();
}
function tickWorkout() {
  if (!WO) return;
  const clock = document.getElementById('wo-clock');
  if (clock) clock.textContent = fmtSec(((WO.endedAt || Date.now()) - WO.startedAt) / 1000);
  if (WO.view !== 'rest' || !WO.rest) return;
  const left = (WO.rest.endsAt - Date.now()) / 1000;
  const t = document.getElementById('wo-ring-t'), bar = document.getElementById('wo-ring-bar'), ring = document.getElementById('wo-ring');
  if (t) t.textContent = left >= 0 ? fmtSec(Math.ceil(left)) : '+' + fmtSec(-left);
  if (bar) {
    const C = 2 * Math.PI * 96;
    bar.style.strokeDashoffset = String(C * (1 - Math.max(0, Math.min(1, left / WO.rest.total))));
  }
  if (ring) { ring.classList.toggle('ending', left <= 10 && left > 0); ring.classList.toggle('over', left <= 0); }
  const L = Math.ceil(left);
  if (L === 10 && !woRestCued[10]) { woRestCued[10] = 1; beep(660, 120); buzz(80); }
  if (L <= 3 && L >= 1 && !woRestCued[L]) { woRestCued[L] = 1; beep(880, 90); }
  if (left <= 0 && !woRestCued[0]) { woRestCued[0] = 1; beep(1320, 380, 0.22); buzz([200, 100, 200]); }
}
function finishWorkoutData() {
  // recalcular kcal de lo hecho hoy (NutrIA las suma solas)
  Object.values(WO.entryIds).forEach(id => {
    const en = (state.gym.logs[WO.date] || []).find(e => e.id === id);
    if (en) { en.caloriesBurned = null; estimateGymEntryCalories(WO.date, id); }
  });
  persistGym();
}
function workoutStats() {
  const entries = Object.values(WO.entryIds).map(id => (state.gym.logs[WO.date] || []).find(e => e.id === id)).filter(Boolean);
  const sets = entries.reduce((s, e) => s + e.sets.length, 0);
  const volume = entries.reduce((s, e) => s + e.sets.reduce((a, x) => a + x.reps * x.weight, 0), 0);
  return { entries, sets, volume, mins: Math.round(((WO.endedAt || Date.now()) - WO.startedAt) / 60000) };
}

function renderWorkout() {
  const el = document.getElementById('wo');
  if (!el || !WO) return;
  const total = WO.plan.length;
  const prog = WO.plan.map((it, i) => {
    const d = setsDone(i);
    if (d >= it.sets) return '<span class="done"></span>';
    if (i === WO.idx) return `<span class="cur" style="--p:${Math.round(d / it.sets * 100)}%"></span>`;
    return '<span></span>';
  }).join('');
  const top = `<div class="wo-top">
      <button class="wo-x" id="wo-close" aria-label="Salir">✕</button>
      <div class="wo-prog">${prog || '<span></span>'}</div>
      <div class="wo-clock" id="wo-clock">${fmtSec((Date.now() - WO.startedAt) / 1000)}</div>
      <button class="wo-x" id="wo-coach" aria-label="Coach IA" style="font-size:12px; font-weight:800; color:var(--accent);">IA</button>
    </div>`;

  if (WO.view === 'empty') {
    el.innerHTML = top + `<div class="wo-sum"><div class="wo-sum-big">Entrenamiento libre</div>
      <div class="today-sub">Elegí el primer ejercicio y arrancá. Podés sumar los que quieras sobre la marcha.</div>
      <button class="wo-main-btn" id="wo-add" style="margin-top:24px;">Elegir ejercicio</button></div>`;
    bindWO(); return;
  }
  if (WO.view === 'summary') { renderSummary(el, top); return; }
  if (WO.view === 'done') {
    const st = workoutStats();
    el.innerHTML = top + `<div class="wo-sum">
      <div class="today-kicker" style="margin-top:28px;">${WO.plan.length ? 'Plan completo' : ''}</div>
      <div class="wo-sum-big">¿Seguís o terminás?</div>
      <div class="today-sub">${st.entries.length} ${st.entries.length === 1 ? 'ejercicio' : 'ejercicios'} · ${st.sets} series · ${fmtSec((Date.now() - WO.startedAt) / 1000)}</div>
      <button class="wo-main-btn" id="wo-done-add" style="margin-top:28px;">+ Agregar otro ejercicio</button>
      <button class="btn secondary big" id="wo-done-finish" style="width:100%; margin-top:10px;">Terminar y ver resumen</button>
      <button class="wo-ghost" id="wo-prev" style="margin-top:8px;">‹ Volver al último ejercicio</button>
      <button id="wo-add" style="display:none"></button>
    </div>`;
    bindWO(); return;
  }

  const it = curItem(), ex = curEx();
  const img0 = exImg(ex, 0), img1 = exImg(ex, 1);
  const media = `<div class="wo-media">
      ${img0 ? `<img class="a" src="${img0}" alt=""><img class="b" src="${img1 || img0}" alt="">
        <div class="wo-phase"><span>Inicio ↔ Final</span></div>
        <button class="wo-how" id="wo-how">Cómo se hace</button>`
      : `<div class="wo-noimg">No encontré la ilustración de este ejercicio<button class="btn secondary" id="wo-pick-img">Elegir ilustración</button></div>`}
    </div>`;
  const chips = ex ? ex.m.map(m => `<span class="chip acc">${escapeHtml(muscleEs(m))}</span>`).join('') + (ex.eq ? `<span class="chip">${escapeHtml(EXDB.equipment[ex.eq] || ex.eq)}</span>` : '') : '';
  const restChip = `<button class="chip gold" id="wo-rest-chip">Descanso ${fmtSec(restFor(it.name, ex))}</button><span class="chip">≈${estimateExKcal(it.name, it.sets)} kcal</span>`;
  const head = `<div class="wo-count">Ejercicio ${WO.idx + 1} de ${total} · ${it.sets}×${escapeHtml(String(it.reps))}</div>
    ${media}
    <div class="wo-head"><div style="flex:1; min-width:0;"><div class="wo-name">${escapeHtml(it.name)}</div>
    <div class="wo-chips">${chips}${restChip}</div></div>${miniBodySvg(ex, 96)}</div>
    <div class="wo-sets">${woSetChips(it)}</div>`;

  if (WO.view === 'rest' && WO.rest) {
    const next = WO.plan[WO.rest.nextIdx];
    const nextTxt = WO.rest.nextIdx === WO.idx
      ? `Próximo: <strong>serie ${setsDone(WO.idx) + 1} de ${it.sets}</strong>`
      : `Próximo ejercicio: <strong>${escapeHtml(next.name)}</strong>`;
    const C = 2 * Math.PI * 96;
    el.innerHTML = top + `<div class="wo-count">${WO.rest.nextIdx === WO.idx ? 'Descanso' : 'Ejercicio terminado · descanso'}</div>
      <div class="wo-rest">
        <div class="wo-ring" id="wo-ring"><svg viewBox="0 0 220 220"><circle class="trk" cx="110" cy="110" r="96" fill="none" stroke-width="14"/>
          <circle class="bar" id="wo-ring-bar" cx="110" cy="110" r="96" fill="none" stroke-width="14" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="0"/></svg>
          <div class="wo-ring-c"><div class="wo-ring-t" id="wo-ring-t"></div><div class="wo-ring-l">descanso</div></div></div>
        <div class="wo-rest-next">${nextTxt}</div>
        <div class="wo-rest-btns"><button id="wo-minus">−15s</button><button class="skip" id="wo-skip">Listo, seguir</button><button id="wo-plus">+15s</button></div>
        <div class="wo-rest-note">Los ajustes de ±15s quedan guardados como descanso de “${escapeHtml(it.name)}”.</div>
        ${typeof restAlertPromptHtml === 'function' ? restAlertPromptHtml() : ''}
      </div>
      ${WO.rest.nextIdx !== WO.idx && next ? `<div class="today-card" style="margin-top:14px; display:flex; gap:12px; align-items:center;">${thumbHtml(next.name)}<div><div class="today-kicker">Preparate</div><div style="font-weight:800;">${escapeHtml(next.name)}</div><div class="today-sub">${next.sets}×${escapeHtml(String(next.reps))}</div></div></div>` : ''}`;
    bindWO(); if (typeof bindRestAlertPrompt === 'function') bindRestAlertPrompt(); tickWorkout(); return;
  }

  const inp = woInputs();
  el.innerHTML = top + head + `
    <div class="wo-hint">${escapeHtml(inp.hint || '')}</div>
    <div class="wo-steppers">
      <div class="stepper"><div class="stepper-label">Peso</div><div class="stepper-row"><button data-st="w" data-d="-2.5">−</button>
        <div class="stepper-val"><input id="wo-w" inputmode="decimal" value="${inp.weight}"></div><button data-st="w" data-d="2.5">+</button></div><div class="stepper-unit">kg</div></div>
      <div class="stepper"><div class="stepper-label">Repeticiones</div><div class="stepper-row"><button data-st="r" data-d="-1">−</button>
        <div class="stepper-val"><input id="wo-r" inputmode="numeric" value="${inp.reps}"></div><button data-st="r" data-d="1">+</button></div><div class="stepper-unit">reps</div></div>
    </div>
    <button class="wo-main-btn" id="wo-done">Serie ${setsDone(WO.idx) + 1} hecha</button>
    <div class="wo-row">
      <button class="wo-ghost" id="wo-prev" ${WO.idx === 0 ? 'disabled' : ''}>‹ Anterior</button>
      <button class="wo-ghost" id="wo-add">+ Ejercicio</button>
      <button class="wo-ghost" id="wo-next">${WO.idx >= total - 1 ? 'Terminar' : 'Saltar ›'}</button>
    </div>`;
  bindWO();
}
// Series del ejercicio: las hechas muestran reps×kg y se pueden tocar para corregir
function woSetChips(it) {
  const en = WO.entryIds[WO.idx] && (state.gym.logs[WO.date] || []).find(e => e.id === WO.entryIds[WO.idx]);
  const done = en ? en.sets : [];
  const n = Math.max(it.sets, done.length);
  return Array.from({ length: n }, (_, i) => {
    if (i < done.length) return `<button class="wo-set done" data-edit-set="${i}">${done[i].reps}×${done[i].weight}</button>`;
    return `<div class="wo-set ${i === done.length && WO.view === 'set' ? 'cur' : ''}">${i + 1}</div>`;
  }).join('') + (done.length ? '<span class="wo-set-hint">tocá una serie para corregirla</span>' : '');
}
function bindWO() {
  const $ = id => document.getElementById(id);
  const on = (id, fn) => { const b = $(id); if (b) b.onclick = fn; };
  on('wo-close', () => {
    if (WO.view === 'summary') { WO = null; saveWO(); closeWorkoutUI(); renderAll(); return; }
    openExitSheet();
  });
  on('wo-done-add', () => document.getElementById('wo-add').click());
  on('wo-done-finish', () => endWorkout());
  on('wo-coach', () => { if (typeof openCoach === 'function') openCoach(); });
  on('wo-how', () => openHowTo(curItem().name));
  on('wo-rest-chip', () => openHowTo(curItem().name, true));
  on('wo-pick-img', () => openExercisePicker(ex => { setExMeta(curItem().name, { dbId: ex ? ex.id : '' }); curItem().dbId = ex ? ex.id : null; saveWO(); renderWorkout(); }, curItem().name));
  on('wo-add', () => openExercisePicker(ex => {
    if (!ex) return;
    const name = exName(ex);
    setExMeta(name, { dbId: ex.id });
    // si el ejercicio actual no arrancó, el nuevo va primero; si no, queda como el siguiente
    const insertAt = WO.view === 'empty' ? 0 : WO.view === 'done' ? WO.plan.length : (setsDone(WO.idx) === 0 ? WO.idx : WO.idx + 1);
    const fromDone = WO.view === 'done';
    const shift = (obj) => { const o = {}; Object.keys(obj).forEach(k => { const n = Number(k); o[n >= insertAt ? n + 1 : n] = obj[k]; }); return o; };
    WO.done = shift(WO.done); WO.entryIds = shift(WO.entryIds);
    WO.plan.splice(insertAt, 0, { name, sets: 3, reps: '8-12', note: '', dbId: ex.id });
    if (WO.view === 'empty' || fromDone || insertAt === WO.idx) { WO.idx = insertAt; WO.view = 'set'; WO.rest = null; }
    WO.input = {};
    saveWO(); renderWorkout();
  }));
  on('wo-prev', () => {
    if (WO.view === 'done') { WO.view = 'set'; saveWO(); renderWorkout(); return; }
    if (WO.idx > 0) { WO.idx--; WO.view = 'set'; WO.rest = null; restAlertCancel(); saveWO(); renderWorkout(); }
  });
  on('wo-next', () => {
    if (WO.idx >= WO.plan.length - 1) { WO.view = 'done'; WO.rest = null; }
    else { WO.idx++; WO.view = 'set'; WO.rest = null; }
    restAlertCancel();
    saveWO(); renderWorkout();
  });
  on('wo-skip', endRest);
  on('wo-minus', () => adjustRest(-15));
  on('wo-plus', () => adjustRest(15));
  on('wo-done', () => {
    const w = Math.max(0, Number(String($('wo-w').value).replace(',', '.')) || 0);
    const r = Math.max(1, Math.round(Number($('wo-r').value) || 1));
    WO.input = {};
    logSet(w, r);
    beep(520, 80);
    afterSet();
  });
  document.querySelectorAll('#wo [data-st]').forEach(b => {
    b.onclick = () => {
      const inp = woInputs();
      const d = Number(b.dataset.d);
      if (b.dataset.st === 'w') { inp.weight = Math.max(0, Math.round(((Number(String($('wo-w').value).replace(',', '.')) || 0) + d) * 4) / 4); $('wo-w').value = inp.weight; }
      else { inp.reps = Math.max(1, (Number($('wo-r').value) || 0) + d); $('wo-r').value = inp.reps; }
      saveWO();
    };
  });
  const w = $('wo-w'), r = $('wo-r');
  if (w) w.oninput = () => { woInputs().weight = Number(String(w.value).replace(',', '.')) || 0; saveWO(); };
  if (r) r.oninput = () => { woInputs().reps = Number(r.value) || 0; saveWO(); };
  document.querySelectorAll('#wo [data-edit-set]').forEach(b => {
    b.onclick = () => {
      if (typeof openEntryEditor !== 'function') return;
      openEntryEditor(WO.date, WO.entryIds[WO.idx], (entry) => {
        WO.done[WO.idx] = entry ? entry.sets.length : 0;
        if (!entry) delete WO.entryIds[WO.idx];
        WO.input = {}; saveWO(); renderWorkout();
      });
    };
  });
  on('wo-share', () => { const p = WO.prs[0]; if (p) shareRecordCard(p.name, p.weight, p.reps, WO.date); });
  on('wo-finish', () => { WO = null; saveWO(); closeWorkoutUI(); renderAll(); });
}
function endWorkout() {
  closeSheet();
  WO.view = 'summary'; WO.endedAt = Date.now(); WO.rest = null;
  restAlertCancel();
  finishWorkoutData(); saveWO();
  if (!document.getElementById('wo')) openWorkoutUI(); else renderWorkout();
  if (typeof checkAchievements === 'function') setTimeout(() => checkAchievements({ session: true }), 900);
}
function minimizeWorkout() { closeSheet(); closeWorkoutUI(); renderAll(); renderMiniBar(); }
function openExitSheet() {
  const st = workoutStats();
  const ov = openSheet(`<h4>¿Qué hacemos?</h4>
    <div class="today-sub" style="margin-bottom:14px;">Lo que ya hiciste (${st.sets} ${st.sets === 1 ? 'serie' : 'series'}) está guardado.</div>
    <button class="btn big" id="ex-min" style="width:100%; margin-bottom:8px;">Minimizar — sigo entrenando</button>
    <button class="btn secondary big" id="ex-end" style="width:100%; margin-bottom:8px;">Terminar entrenamiento</button>
    <button class="wo-ghost" id="ex-cancel" style="width:100%;">Volver</button>`);
  ov.querySelector('#ex-min').onclick = minimizeWorkout;
  ov.querySelector('#ex-end').onclick = endWorkout;
  ov.querySelector('#ex-cancel').onclick = closeSheet;
}
// Mini barra arriba mientras hay un entrenamiento en curso y la pantalla grande está cerrada
let miniTicker = null;
function renderMiniBar() {
  let bar = document.getElementById('wo-mini');
  const active = WO && WO.view !== 'summary' && !document.getElementById('wo');
  if (!active) { if (bar) bar.remove(); clearInterval(miniTicker); miniTicker = null; return; }
  if (!bar) {
    bar = document.createElement('button');
    bar.id = 'wo-mini'; bar.className = 'wo-mini';
    bar.onclick = () => { bar.remove(); openWorkoutUI(); };
    document.body.appendChild(bar);
  }
  const tick = () => {
    if (!WO || document.getElementById('wo')) { renderMiniBar(); return; }
    const resting = WO.view === 'rest' && WO.rest;
    const left = resting ? (WO.rest.endsAt - Date.now()) / 1000 : 0;
    const it = WO.plan[WO.idx];
    bar.classList.toggle('resting', !!resting);
    bar.classList.toggle('over', !!resting && left <= 0);
    bar.innerHTML = resting
      ? `<span class="mini-dot"></span><b>${left >= 0 ? fmtSec(Math.ceil(left)) : '+' + fmtSec(-left)}</b> descanso<span class="mini-go">Volver ›</span>`
      : `<span class="mini-dot"></span><b>${fmtSec((Date.now() - WO.startedAt) / 1000)}</b> ${it ? escapeHtml(it.name) : 'Entrenando'}<span class="mini-go">Volver ›</span>`;
  };
  tick();
  if (!miniTicker) miniTicker = setInterval(tick, 500);
}
function renderSummary(el, top) {
  const st = workoutStats();
  el.innerHTML = top + `<div class="wo-sum">
    <div class="today-kicker" style="margin-top:18px;">Entrenamiento terminado</div>
    <div class="wo-sum-big">${escapeHtml(WO.label)}</div>
    <div class="wo-sum-grid">
      <div class="wo-sum-cell"><span>Duración</span><b>${st.mins} min</b></div>
      <div class="wo-sum-cell"><span>Ejercicios</span><b>${st.entries.length}</b></div>
      <div class="wo-sum-cell"><span>Series</span><b>${st.sets}</b></div>
      <div class="wo-sum-cell"><span>Volumen</span><b>${st.volume >= 1000 ? (Math.round(st.volume / 100) / 10) + ' t' : Math.round(st.volume) + ' kg'}</b></div>
    </div>
    ${WO.prs.map(p => `<div class="wo-pr-row"><span>🏆 ${escapeHtml(p.name)}</span><span>${p.weight} kg × ${p.reps}</span></div>`).join('')}
    <div class="today-sub" style="margin:12px 0 18px;">Las calorías de la sesión se calculan solas y aparecen en NutrIA.</div>
    ${WO.prs.length ? '<button class="btn secondary big" id="wo-share" style="width:100%; margin-bottom:10px;">Compartir récord</button>' : ''}
    <button class="wo-main-btn" id="wo-finish">Listo</button>
  </div>`;
  bindWO();
}

/* ====================== CÓMO SE HACE + DESCANSO EDITABLE ====================== */
function openSheet(html) {
  closeSheet();
  const ov = document.createElement('div');
  ov.className = 'sheet-ov'; ov.id = 'sheet-ov';
  ov.innerHTML = `<div class="sheet"><div class="sheet-grab"></div>${html}</div>`;
  ov.onclick = (e) => { if (e.target === ov) closeSheet(); };
  document.body.appendChild(ov);
  return ov;
}
function closeSheet() { const o = document.getElementById('sheet-ov'); if (o) o.remove(); }
async function openHowTo(name, focusRest) {
  const ex = matchExercise(name);
  const rest = restFor(name, ex);
  const ov = openSheet(`
    <h4>${escapeHtml(name)}</h4>
    ${ex ? `<div class="wo-chips">${ex.m.map(m => `<span class="chip acc">${escapeHtml(muscleEs(m))}</span>`).join('')}${ex.s.slice(0, 3).map(m => `<span class="chip">${escapeHtml(muscleEs(m))}</span>`).join('')}</div>
    <div class="sheet-imgs"><figure><img src="${exImg(ex, 0)}" alt=""><figcaption>Inicio</figcaption></figure><figure><img src="${exImg(ex, 1) || exImg(ex, 0)}" alt=""><figcaption>Final</figcaption></figure></div>
    <div id="howto-steps" class="today-sub">Cargando la técnica…</div>` : '<div class="today-sub">Este ejercicio no tiene ilustración asignada.</div>'}
    <div class="rest-edit"><div><div class="today-sub">Descanso entre series</div><div class="rv" id="rest-val">${fmtSec(rest)}</div>
      <div class="today-sub" style="font-size:11px;">${exMeta(name).restSec ? 'Personalizado por vos' : 'Sugerido según el tipo de ejercicio'}</div></div>
      <div style="display:flex; gap:8px;"><button id="rest-m">−</button><button id="rest-p">+</button></div></div>
    <div style="display:flex; gap:8px; margin-top:12px;">
      <button class="btn secondary" id="howto-change" style="flex:1;">Cambiar ilustración</button>
      <button class="btn" id="howto-close" style="flex:1;">Cerrar</button></div>`);
  const upd = (d) => {
    const v = Math.max(15, Math.min(600, restFor(name, ex) + d));
    setExMeta(name, { restSec: v });
    document.getElementById('rest-val').textContent = fmtSec(v);
    if (WO && WO.view !== 'summary') renderWorkout();
  };
  ov.querySelector('#rest-m').onclick = () => upd(-15);
  ov.querySelector('#rest-p').onclick = () => upd(15);
  ov.querySelector('#howto-close').onclick = closeSheet;
  ov.querySelector('#howto-change').onclick = () => {
    closeSheet();
    openExercisePicker(pick => {
      setExMeta(name, { dbId: pick ? pick.id : '' });
      if (WO) WO.plan.forEach(it => { if (it.name === name) it.dbId = pick ? pick.id : null; });
      saveWO(); if (WO && document.getElementById('wo')) renderWorkout(); renderAll();
    }, name);
  };
  if (focusRest) ov.querySelector('.rest-edit').scrollIntoView({ block: 'center' });
  if (ex) {
    const steps = await getTechnique(ex);
    const box = document.getElementById('howto-steps');
    if (box) box.outerHTML = steps.length ? `<ol>${steps.map(s => `<li>${escapeHtml(s)}</li>`).join('')}</ol>` : '<div class="today-sub">No pude cargar la técnica ahora.</div>';
  }
}
// Técnica en español: se traduce una sola vez con IA y queda guardada
async function getTechnique(ex) {
  if (!state.gym.exerciseInfo) state.gym.exerciseInfo = {};
  const cached = state.gym.exerciseInfo[ex.id];
  if (cached && cached.cues) return cached.cues;
  let instructions = [];
  try {
    const r = await fetch(EXDB_MEDIA + ex.id + '.json');
    if (r.ok) instructions = (await r.json()).instructions || [];
  } catch (e) {}
  try {
    const parsed = await callAiFunction({ action: 'tecnica', name: ex.en, instructions });
    if (parsed && Array.isArray(parsed.cues) && parsed.cues.length) {
      state.gym.exerciseInfo[ex.id] = { cues: parsed.cues, es: parsed.es || null };
      persistGym();
      return parsed.cues;
    }
  } catch (e) {}
  return instructions; // si falla la IA, en inglés
}

/* ====================== SELECTOR DE EJERCICIOS ====================== */
function openExercisePicker(onPick, initialQuery) {
  if (!EXDB) { loadExDb().then(() => openExercisePicker(onPick, initialQuery)); return; }
  const muscles = Object.keys(EXDB.muscles).filter(m => m !== 'neck');
  const ov = openSheet(`
    <h4>Elegí el ejercicio</h4>
    <input class="picker-search" id="pk-q" placeholder="Buscá: press banca, remo, sentadilla…" value="${escapeHtml(initialQuery || '')}">
    <div class="picker-chips" id="pk-m"><button class="chip on" data-m="">Todos</button>${muscles.map(m => `<button class="chip" data-m="${m}">${escapeHtml(EXDB.muscles[m])}</button>`).join('')}</div>
    <div id="pk-list"></div>
    <button class="btn secondary" id="pk-none" style="width:100%; margin-top:12px;">Usar sin ilustración</button>`);
  let muscle = '';
  const draw = () => {
    const q = ov.querySelector('#pk-q').value;
    const list = searchExercises(q, muscle, 40);
    ov.querySelector('#pk-list').innerHTML = list.length ? list.map(ex => `<div class="picker-row" data-id="${ex.id}">
        <img src="${exImg(ex, 0)}" loading="lazy" alt="">
        <div><div class="picker-name">${escapeHtml(exName(ex))}</div><div class="picker-sub">${ex.m.map(muscleEs).join(', ')}${ex.es ? '' : ' · ' + escapeHtml(ex.en)}</div></div></div>`).join('')
      : '<div class="empty">No encontré nada con eso. Probá con otra palabra (o en inglés).</div>';
    ov.querySelectorAll('.picker-row').forEach(row => { row.onclick = () => { closeSheet(); onPick(EXDB_BY_ID[row.dataset.id]); }; });
  };
  ov.querySelector('#pk-q').oninput = draw;
  ov.querySelectorAll('#pk-m .chip').forEach(c => {
    c.onclick = () => { muscle = c.dataset.m; ov.querySelectorAll('#pk-m .chip').forEach(x => x.classList.toggle('on', x === c)); draw(); };
  });
  ov.querySelector('#pk-none').onclick = () => { closeSheet(); onPick(null); };
  draw();
}

/* ====================== FESTEJO Y TARJETA DE RÉCORD ====================== */
function toast(msg) {
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = msg;
  document.body.appendChild(t);
  requestAnimationFrame(() => t.classList.add('show'));
  setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 400); }, 2600);
}
function confetti() {
  const c = document.createElement('canvas');
  c.className = 'confetti';
  c.width = innerWidth * devicePixelRatio; c.height = innerHeight * devicePixelRatio;
  document.body.appendChild(c);
  const ctx = c.getContext('2d');
  const colors = ['#3EE08F', '#E0B252', '#EEF1F3', '#5BEBA3'];
  const P = Array.from({ length: 140 }, () => ({
    x: c.width / 2 + (Math.random() - .5) * c.width * .3, y: c.height * .35,
    vx: (Math.random() - .5) * 26 * devicePixelRatio, vy: (-Math.random() * 22 - 8) * devicePixelRatio,
    s: (4 + Math.random() * 6) * devicePixelRatio, r: Math.random() * 6, vr: (Math.random() - .5) * .4, col: colors[Math.floor(Math.random() * colors.length)]
  }));
  const t0 = performance.now();
  (function frame(t) {
    ctx.clearRect(0, 0, c.width, c.height);
    P.forEach(p => { p.vy += 0.9 * devicePixelRatio; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.col; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore(); });
    if (t - t0 < 2600) requestAnimationFrame(frame); else c.remove();
  })(t0);
}
function celebratePR(name, weight, reps) {
  confetti();
  toast(`🏆 Récord en ${name}: ${weight} kg × ${reps}`);
  buzz([60, 60, 60, 60, 240]);
  beep(784, 120); setTimeout(() => beep(1046, 200), 130);
}
async function shareRecordCard(name, weight, reps, date) {
  const W = 1080, H = 1350;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  x.fillStyle = '#07090B'; x.fillRect(0, 0, W, H);
  const ex = matchExercise(name);
  const src = exImg(ex, 1) || exImg(ex, 0);
  if (src) {
    try {
      const img = await new Promise((res, rej) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = rej; i.src = src; });
      const h = W * img.height / img.width;
      x.globalAlpha = 0.55; x.drawImage(img, 0, 120, W, h); x.globalAlpha = 1;
      const g = x.createLinearGradient(0, 120 + h * 0.4, 0, 120 + h); g.addColorStop(0, 'rgba(7,9,11,0)'); g.addColorStop(1, '#07090B');
      x.fillStyle = g; x.fillRect(0, 120, W, h);
    } catch (e) {}
  }
  x.fillStyle = '#3EE08F'; x.font = '800 40px Manrope, sans-serif'; x.fillText('NUEVO RÉCORD', 80, 110);
  x.fillStyle = '#EEF1F3'; x.font = '800 76px Manrope, sans-serif';
  const words = name.split(' '); let line = '', y = 920;
  words.forEach(w => { if (x.measureText(line + w).width > W - 160) { x.fillText(line, 80, y); line = ''; y += 86; } line += w + ' '; });
  x.fillText(line, 80, y);
  x.fillStyle = '#E0B252'; x.font = '800 170px Manrope, sans-serif'; x.fillText(weight + ' kg', 80, y + 200);
  x.fillStyle = '#8A949C'; x.font = '700 48px Manrope, sans-serif'; x.fillText('× ' + reps + ' reps · ' + fmtLabel(date), 80, y + 270);
  x.fillStyle = '#EEF1F3'; x.font = '800 44px Manrope, sans-serif'; x.fillText('PotencIA', 80, H - 70);
  const blob = await new Promise(r => c.toBlob(r, 'image/png'));
  const file = new File([blob], 'record-potencia.png', { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'Nuevo récord' }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'record-potencia.png'; a.click();
}

/* ====================== TARJETA "HOY" Y RUTINA EN TARJETAS ====================== */
function routineNextIndex() {
  const r = state.gym.currentRoutine;
  if (!r || !r.days || !r.days.length) return -1;
  const monday = getMonday(todayStr());
  let sessions = 0;
  // días entrenados esta semana (incluye hoy si ya entrenaste: así "próximo" avanza)
  for (let k = 0; k < 7; k++) {
    const d = addDaysStr(monday, k);
    if (d > todayStr()) break;
    if ((state.gym.logs[d] || []).length) sessions++;
  }
  return sessions % r.days.length;
}
function startRoutineDay(i) {
  const r = state.gym.currentRoutine;
  const day = r.days[i];
  startWorkout(day.exercises.map(e => planItem(e.name, e.sets, e.reps, e.note)), day.day + ' · ' + day.focus);
}
function dayKcal(day) { return day.exercises.reduce((a, e) => a + estimateExKcal(e.name, e.sets), 0); }
function estMinutes(exercises) {
  return Math.round(exercises.reduce((s, e) => s + (Number(e.sets) || 3) * (0.75 + restFor(e.name) / 60), 0) + 5);
}
// Highlights de los últimos 30 días (chiquitos, al pie de la tarjeta principal)
function highlights30() {
  const today = todayStr(), from = addDaysStr(today, -30), from60 = addDaysStr(today, -60);
  let sessions = 0, volume = 0;
  const bestNow = {}, bestBefore = {};
  Object.keys(state.gym.logs || {}).forEach(d => {
    const entries = state.gym.logs[d] || [];
    if (!entries.length || d > today) return;
    if (d > from) sessions++;
    entries.forEach(en => en.sets.forEach(st => {
      const e1 = (Number(st.weight) || 0) * (1 + (Number(st.reps) || 0) / 30);
      const k = en.exerciseName.toLowerCase();
      if (d > from) { volume += (Number(st.reps) || 0) * (Number(st.weight) || 0); bestNow[k] = Math.max(bestNow[k] || 0, e1); }
      else if (d > from60) bestBefore[k] = Math.max(bestBefore[k] || 0, e1);
    }));
  });
  const prs = computeRecords().filter(r => r.date > from && r.prev).length;
  // fuerza: cambio promedio del 1RM estimado en ejercicios hechos en ambos períodos
  const common = Object.keys(bestNow).filter(k => bestBefore[k] > 0 && bestNow[k] > 0);
  const strength = common.length ? Math.round(common.reduce((a, k) => a + (bestNow[k] / bestBefore[k] - 1), 0) / common.length * 100) : null;
  return { sessions, volume, prs, strength };
}
function renderHomeHero() {
  const box = document.getElementById('home-hero');
  if (!box) return;
  const today = todayStr();
  const map = trainingDaysMap();
  const monday = getMonday(selectedDate);
  const labels = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
  let gymDays = 0;
  const strip = labels.map((l, k) => {
    const d = addDaysStr(monday, k), v = map[d] || '';
    if (v.includes('g')) gymDays++;
    const cls = v.includes('g') && v.includes('s') ? 'gs' : v.includes('g') ? 'g' : v.includes('s') ? 's' : '';
    return `<button class="wk-day" data-day="${d}"><i class="${cls}${d === today ? ' today' : ''}${d === selectedDate ? ' sel' : ''}"></i>${l}</button>`;
  }).join('');
  const r = state.gym.currentRoutine;
  const target = r && r.days ? r.days.length : 0;
  const streak = weeklyStreak(map);
  const weekLine = target
    ? `<b>${gymDays} de ${target}</b> sesiones esta semana`
    : `<b>${gymDays}</b> ${gymDays === 1 ? 'sesión' : 'sesiones'} esta semana`;
  const progressBar = target ? `<div class="wk-bar"><div style="width:${Math.min(100, Math.round(gymDays / target * 100))}%"></div></div>` : '';

  // qué hacer ahora
  let now = '';
  if (WO && WO.view !== 'summary') {
    const it = WO.plan[WO.idx];
    now = `<div class="today-kicker">En curso</div>
      <div class="today-title">${escapeHtml(WO.label)}</div>
      <div class="today-sub">${it ? 'Vas por: ' + escapeHtml(it.name) : 'Sin ejercicios todavía'} · ${fmtSec((Date.now() - WO.startedAt) / 1000)}</div>
      <div class="today-actions" style="margin-top:14px;"><button class="btn big" id="today-resume">Volver al entrenamiento</button>
      <button class="btn secondary big" id="today-discard">Terminar</button></div>`;
  } else {
    const i = routineNextIndex();
    const trainedToday = (state.gym.logs[today] || []).length > 0;
    if (i >= 0) {
      const day = r.days[i];
      now = `<div class="today-kicker">${trainedToday ? 'Ya entrenaste hoy · próximo' : 'Te toca hoy'}</div>
        <div class="today-title">${escapeHtml(day.focus)}</div>
        <div class="today-sub">${escapeHtml(day.day)} · ${day.exercises.length} ejercicios · ~${estMinutes(day.exercises)} min · ≈${dayKcal(day)} kcal</div>
        <div class="today-thumbs">${day.exercises.map(e => thumbHtml(e.name)).join('')}</div>
        <div class="today-actions"><button class="btn big" id="today-start">Empezar</button><button class="btn secondary big" id="today-free">Libre</button></div>
        <button class="wo-ghost" id="today-log" style="margin-top:6px;">¿Entrenaste sin la app? Cargalo acá ›</button>`;
    } else {
      now = `<div class="today-kicker">Hoy</div><div class="today-title">Entrenamiento libre</div>
        <div class="today-sub">Elegí los ejercicios sobre la marcha, o generá tu rutina en "Rutina".</div>
        <div class="today-actions" style="margin-top:14px;"><button class="btn big" id="today-free">Empezar libre</button></div>
        <button class="wo-ghost" id="today-log" style="margin-top:6px;">¿Entrenaste sin la app? Cargalo acá ›</button>`;
    }
  }
  const h = highlights30();
  const vol = h.volume >= 1000 ? (Math.round(h.volume / 100) / 10) + ' t' : Math.round(h.volume) + ' kg';
  box.innerHTML = `
    <div class="wk-strip">${strip}</div>
    <div class="wk-line">${weekLine}${streak ? ` · racha <b>${streak} ${streak === 1 ? 'semana' : 'semanas'}</b>` : ''}</div>
    ${progressBar}
    <div class="home-now">${now}</div>
    <div class="hl-row" title="Últimos 30 días">
      <div><span>Sesiones</span><b>${h.sessions}</b></div>
      <div><span>Récords</span><b class="gold">${h.prs}</b></div>
      <div><span>Volumen</span><b>${vol}</b></div>
      <div><span>Fuerza</span><b class="${h.strength > 0 ? 'up' : h.strength < 0 ? 'down' : ''}">${h.strength == null ? '—' : (h.strength > 0 ? '+' : '') + h.strength + '%'}</b></div>
    </div>
    <div class="hl-cap">Últimos 30 días</div>`;
  const on = (id, fn) => { const b = document.getElementById(id); if (b) b.onclick = fn; };
  on('today-resume', openWorkoutUI);
  on('today-discard', endWorkout);
  on('today-start', () => startRoutineDay(routineNextIndex()));
  on('today-free', () => startWorkout([], 'Entrenamiento libre'));
  on('today-log', () => openBulkLogger());
  box.querySelectorAll('.wk-day').forEach(b => { b.onclick = () => { selectedDate = b.dataset.day; renderAll(); }; });
}
function renderTodayCard() { renderHomeHero(); }
let rcardsScrollBound = false;
function renderRoutine() {
  const container = document.getElementById('routine-content');
  const r = state.gym.currentRoutine;
  if (!r) {
    container.innerHTML = `<div class="today-card"><div class="today-kicker">Rutina</div><div class="today-title">Todavía no tenés rutina</div>
      <div class="today-sub">Generala con IA más abajo, armala vos desde cero, o pedísela al coach.</div>
      <div class="today-actions" style="margin-top:14px;"><button class="btn big" id="rt-scratch">Armar desde cero</button></div></div>`;
    document.getElementById('rt-scratch').onclick = () => { state.gym.currentRoutine = { splitName: 'Mi rutina', coachNote: '', weekStart: todayStr(), days: [] }; persistGym(); openDayEditor(0, true); };
    return;
  }
  const next = routineNextIndex();
  container.innerHTML = `
    <div class="routine-split" style="margin-top:16px;">${escapeHtml(r.splitName)}</div>
    ${r.coachNote ? `<div class="coach-note">${escapeHtml(r.coachNote)}</div>` : ''}
    <div class="rcards" id="rcards">${r.days.map((d, i) => `
      <div class="rcard ${i === next ? 'next' : ''}">
        <div class="rcard-head"><span class="rcard-day">${escapeHtml(d.day)}</span>${i === next ? '<span class="rcard-badge">Próximo</span>' : ''}</div>
        <div class="rcard-focus">${escapeHtml(d.focus)}</div>
        <div class="rcard-meta">${d.exercises.length} ejercicios · ~${estMinutes(d.exercises)} min · ≈${dayKcal(d)} kcal</div>
        ${d.exercises.map(ex => {
          const sug = suggestNextWeight(ex.name, ex.reps);
          return `<div class="rcard-ex" data-how="${escapeHtml(ex.name)}">${thumbHtml(ex.name)}
            <div style="flex:1; min-width:0;"><div class="rcard-ex-name">${escapeHtml(ex.name)}</div>
            <div class="rcard-ex-sub">${ex.sets}×${escapeHtml(String(ex.reps))} · descanso ${fmtSec(restFor(ex.name))} · ≈${estimateExKcal(ex.name, ex.sets)} kcal</div>
            ${musclesText(ex.name) ? `<div class="rcard-ex-mus">${escapeHtml(musclesText(ex.name))}</div>` : ''}
            ${sug ? `<div class="rcard-ex-sug">Sugerido: ${sug.weight} kg</div>` : ''}</div></div>`;
        }).join('')}
        <div style="display:flex; gap:8px; margin-top:12px;"><button class="btn" data-start-day="${i}" style="flex:1;">Empezar</button>
        <button class="btn secondary" data-edit-day="${i}">Editar</button></div>
      </div>`).join('')}
      <div class="rcard rcard-add" id="rt-add-day"><div class="rcard-add-in">+<br><span>Agregar día</span></div></div></div>
    <div class="rdots" id="rdots">${r.days.map((_, i) => `<span class="${i === 0 ? 'on' : ''}"></span>`).join('')}</div>
    <div class="today-sub" style="text-align:center; margin-top:8px;">Podés editar cada día o pedirle cambios al coach (botón verde de abajo a la derecha).</div>`;
  container.querySelectorAll('[data-edit-day]').forEach(b => { b.onclick = () => openDayEditor(Number(b.dataset.editDay)); });
  document.getElementById('rt-add-day').onclick = () => openDayEditor(r.days.length, true);
  container.querySelectorAll('[data-start-day]').forEach(b => { b.onclick = () => startRoutineDay(Number(b.dataset.startDay)); });
  container.querySelectorAll('[data-how]').forEach(b => { b.onclick = () => openHowTo(b.dataset.how); });
  const rc = document.getElementById('rcards');
  rc.onscroll = () => {
    const w = rc.firstElementChild ? rc.firstElementChild.getBoundingClientRect().width + 12 : 1;
    const k = Math.round(rc.scrollLeft / w);
    document.querySelectorAll('#rdots span').forEach((s, j) => s.classList.toggle('on', j === k));
  };
  if (next > 0) requestAnimationFrame(() => { const c = rc.children[next]; if (c) rc.scrollLeft = c.offsetLeft - 4; rc.onscroll(); });
}

/* ====================== MAPA MUSCULAR ====================== */
const MM_GROUP_FALLBACK = { Piernas: ['quadriceps', 'hamstrings', 'glutes'], Pecho: ['chest'], Espalda: ['lats', 'middle back'], Hombros: ['shoulders'], Brazos: ['biceps', 'triceps'], Core: ['abdominals'] };
function weeklyMuscleSets(refDate) {
  const monday = getMonday(refDate);
  const tally = {};
  for (let k = 0; k < 7; k++) {
    const d = addDaysStr(monday, k);
    (state.gym.logs[d] || []).forEach(en => {
      const ex = matchExercise(en.exerciseName);
      const prim = ex ? ex.m : (MM_GROUP_FALLBACK[en.group] || []);
      const sec = ex ? ex.s : [];
      prim.forEach(m => { tally[m] = (tally[m] || 0) + en.sets.length; });
      sec.forEach(m => { tally[m] = (tally[m] || 0) + en.sets.length * 0.5; });
    });
  }
  return tally;
}
function mmColor(v) {
  if (!v) return '#2A343C';
  const t = Math.min(1, v / 12); // ~12 series semanales = grupo bien trabajado
  const a = [30, 107, 73], b = [62, 224, 143];
  const lo = [42, 52, 60];
  const c = t < 0.5 ? lo.map((x, i) => Math.round(x + (a[i] - x) * (t / 0.5))) : a.map((x, i) => Math.round(x + (b[i] - x) * ((t - 0.5) / 0.5)));
  return `rgb(${c.join(',')})`;
}
// Figura estilizada (frente y espalda). Cada músculo se dibuja del lado izquierdo y se espeja.
const MM_SIL_L = [[54,25],[52,29],[41,34],[32,39],[28,48],[26,60],[24,78],[20,95],[18,116],[24,119],[29,101],[33,85],[36,70],[38,62],[40,76],[41,92],[39,110],[37,132],[39,160],[41,177],[39,202],[41,228],[50,230],[52,205],[53,180],[56,152],[58,130],[60,127]];
const MM_FRONT = [
  ['traps', 'M52,30 Q46,33 41,35 L52,37 Z'], ['shoulders', 'M41,36 Q31,38 29,50 Q31,58 37,57 Q39,46 46,40 Z'],
  ['chest', 'M59,40 L47,40 Q40,46 39,57 Q45,65 59,64 Z'], ['biceps', 'M30,58 Q26,68 27,79 Q31,82 34,77 Q36,66 37,59 Z'],
  ['forearms', 'M26,84 Q21,98 21,114 L26,116 Q30,101 33,85 Z'], ['abdominals', 'M59,67 L51,67 Q50,86 52,104 L59,109 Z'],
  ['abdominals', 'M48,66 Q43,72 43,86 Q45,98 50,104 Q48,86 49,67 Z'], ['quadriceps', 'M44,118 Q38,140 41,166 Q47,173 53,169 Q57,146 57,124 Z'],
  ['adductors', 'M58,123 L59.5,125 L59.5,150 Q56,148 56,136 Z'], ['calves', 'M42,182 Q39,200 43,222 L49,222 Q52,202 51,182 Z']
];
const MM_BACK = [
  ['traps', 'M60,26 L51,31 L41,36 Q50,44 54,52 L60,68 Z'], ['shoulders', 'M41,36 Q31,38 29,50 Q31,58 37,57 Q39,46 46,40 Z'],
  ['lats', 'M40,54 Q39,70 46,86 L56,94 L56,72 Q49,62 40,54 Z'], ['middle back', 'M59.5,70 L55,56 L57,72 L57.5,88 L59.5,90 Z'],
  ['lower back', 'M59.5,93 L50,90 Q49,102 51,113 L59.5,115 Z'], ['triceps', 'M30,58 Q26,68 27,79 Q31,82 34,77 Q36,66 37,59 Z'],
  ['forearms', 'M26,84 Q21,98 21,114 L26,116 Q30,101 33,85 Z'], ['glutes', 'M59.5,117 Q48,114 42,122 Q42,134 50,136 Q57,136 59.5,130 Z'],
  ['abductors', 'M41,122 Q38,128 39,138 L42,136 Q41,128 42,123 Z'], ['hamstrings', 'M43,139 Q40,154 43,170 L54,170 Q57,154 57,139 Z'],
  ['calves', 'M42,178 Q38,192 43,210 Q47,214 52,208 Q54,192 51,178 Z']
];
function mmMirror(d) { return d.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (m, x, y) => `${+(120 - x).toFixed(1)},${y}`); }
function mmSilhouette() {
  const r = MM_SIL_L.map(([x, y]) => `${x},${y}`), l = MM_SIL_L.slice().reverse().map(([x, y]) => `${120 - x},${y}`);
  return `<ellipse cx="60" cy="14" rx="9" ry="11" fill="#1B2329"/><polygon points="${r.concat(l).join(' ')}" fill="#1B2329"/>`;
}
function mmShapes(list, tally) {
  return list.map(([m, d]) => {
    const attrs = `class="mm-part" data-m="${m}" fill="${mmColor(tally[m])}"`;
    return `<path ${attrs} d="${d}"/><path ${attrs} d="${mmMirror(d)}"/>`;
  }).join('');
}
function renderMuscleMap() {
  const box = document.getElementById('muscle-map');
  if (!box) return;
  const tally = weeklyMuscleSets(selectedDate);
  const svg = (list) => `<svg viewBox="0 0 120 235">${mmSilhouette()}${mmShapes(list, tally)}</svg>`;
  const worked = Object.entries(tally).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  const big = ['chest', 'lats', 'middle back', 'shoulders', 'quadriceps', 'hamstrings', 'glutes', 'biceps', 'triceps', 'abdominals'];
  const missing = big.filter(m => !tally[m]);
  box.innerHTML = `<div class="mm-wrap"><div>${svg(MM_FRONT)}<div class="mm-cap">Frente</div></div><div>${svg(MM_BACK)}<div class="mm-cap">Espalda</div></div></div>
    <div class="mm-legend"><span>0</span><div class="mm-scale"></div><span>12+ series</span></div>
    <div class="mm-detail" id="mm-detail">${worked.length ? 'Tocá un músculo para ver cuántas series le diste esta semana.' : 'Todavía no entrenaste esta semana — el mapa se va pintando con cada serie.'}</div>
    ${missing.length && worked.length ? `<div class="mm-list">${missing.map(m => `<span class="chip">${escapeHtml(muscleEs(m))}: 0</span>`).join('')}</div>` : ''}`;
  box.querySelectorAll('.mm-part').forEach(p => {
    p.onclick = () => {
      const m = p.dataset.m;
      document.getElementById('mm-detail').innerHTML = `<b>${escapeHtml(muscleEs(m))}</b>: ${Math.round((tally[m] || 0) * 10) / 10} series esta semana (las secundarias cuentan media).`;
    };
  });
}

/* ====================== CALENDARIO Y RACHA ====================== */
function trainingDaysMap() {
  const map = {};
  Object.keys(state.gym.logs || {}).forEach(d => { if ((state.gym.logs[d] || []).length) map[d] = (map[d] || '') + 'g'; });
  Object.keys(state.gym.sportLogs || {}).forEach(d => { if ((state.gym.sportLogs[d] || []).length) map[d] = (map[d] || '') + 's'; });
  ['trainings', 'matches'].forEach(k => Object.values((state.sports && state.sports[k]) || {}).forEach(arr => (arr || []).forEach(x => { if (x && x.date) map[x.date] = (map[x.date] || '') + 's'; })));
  return map;
}
function daysInWeekOf(map, mon) { let n = 0; for (let j = 0; j < 7; j++) if (map[addDaysStr(mon, j)]) n++; return n; }
// racha semanal: semanas seguidas con 2+ días entrenados (la actual cuenta si ya llegó a 2)
function weeklyStreak(map) {
  let streak = 0, mon = getMonday(todayStr());
  if (daysInWeekOf(map, mon) >= 2) streak++;
  mon = addDaysStr(mon, -7);
  while (daysInWeekOf(map, mon) >= 2) { streak++; mon = addDaysStr(mon, -7); }
  return streak;
}
function renderCalendar() {
  const box = document.getElementById('training-calendar');
  if (!box) return;
  const map = trainingDaysMap();
  const today = todayStr();
  const weeks = 18;
  const start = addDaysStr(getMonday(today), -7 * (weeks - 1));
  let cells = '';
  for (let k = 0; k < weeks * 7; k++) {
    const d = addDaysStr(start, k);
    const v = map[d] || '';
    const cls = d > today ? 'fut' : (v.includes('g') && v.includes('s') ? 'gs' : v.includes('g') ? 'g' : v.includes('s') ? 's' : '');
    cells += `<i class="${cls}${d === today ? ' today' : ''}" title="${d}"></i>`;
  }
  const streak = weeklyStreak(map);
  const thisWeek = daysInWeekOf(map, getMonday(today));
  const last30 = Object.keys(map).filter(d => d > addDaysStr(today, -30) && d <= today).length;
  box.innerHTML = `<div class="streak-row">
      <div class="streak-cell"><span>Racha</span><b>${streak} ${streak === 1 ? 'semana' : 'semanas'}</b></div>
      <div class="streak-cell"><span>Esta semana</span><b>${thisWeek} ${thisWeek === 1 ? 'día' : 'días'}</b></div>
      <div class="streak-cell"><span>Últimos 30 días</span><b>${last30}</b></div></div>
    <div class="cal">${cells}</div>
    <div class="cal-legend"><span><i style="background:var(--accent)"></i>Gimnasio</span><span><i style="background:var(--gold)"></i>Deporte</span><span>La racha cuenta semanas con 2+ días</span></div>`;
  const cal = box.querySelector('.cal'); cal.scrollLeft = cal.scrollWidth;
}

/* ====================== RÉCORDS ====================== */
function computeRecords() {
  const recs = {};
  Object.keys(state.gym.logs || {}).sort().forEach(d => {
    (state.gym.logs[d] || []).forEach(en => {
      const k = en.exerciseName.toLowerCase();
      en.sets.forEach(s => {
        if (!s.weight) return;
        const r = recs[k] || (recs[k] = { name: en.exerciseName, weight: 0, reps: 0, date: d, e1rm: 0, prev: null });
        if (s.weight > r.weight || (s.weight === r.weight && s.reps > r.reps)) {
          if (s.weight > r.weight && r.weight) r.prev = r.weight;
          r.weight = s.weight; r.reps = s.reps; r.date = d;
        }
        r.e1rm = Math.max(r.e1rm, Math.round(s.weight * (1 + s.reps / 30)));
      });
    });
  });
  return Object.values(recs).sort((a, b) => b.date.localeCompare(a.date));
}
function renderRecords() {
  const box = document.getElementById('records-list');
  if (!box) return;
  const recs = computeRecords();
  if (!recs.length) { box.innerHTML = '<div class="empty">Tus mejores marcas aparecen acá a medida que entrenás.</div>'; return; }
  const weekAgo = addDaysStr(todayStr(), -7);
  box.innerHTML = recs.slice(0, 12).map((r, i) => `<div class="pr-item">${thumbHtml(r.name)}
      <div class="pr-main"><div class="pr-name">${escapeHtml(r.name)}${r.date > weekAgo && r.prev ? '<span class="pr-new">NUEVO</span>' : ''}</div>
      <div class="pr-sub">${fmtLabel(r.date)} · 1RM estimado ${r.e1rm} kg${r.prev ? ' · antes ' + r.prev + ' kg' : ''}</div></div>
      <div class="pr-val"><b>${r.weight} kg</b><span>× ${r.reps}</span></div>
      <button class="pr-share" data-share="${i}" aria-label="Compartir">↗</button></div>`).join('');
  box.querySelectorAll('[data-share]').forEach(b => { b.onclick = () => { const r = recs[Number(b.dataset.share)]; shareRecordCard(r.name, r.weight, r.reps, r.date); }; });
}

function renderProgressExtras() { renderMuscleMap(); renderCalendar(); renderRecords(); }

/* ====================== ARRANQUE ====================== */
restoreWO();
// stubs por si logros.js no cargó
if (typeof restAlertSchedule !== 'function') window.restAlertSchedule = () => {};
if (typeof restAlertCancel !== 'function') window.restAlertCancel = () => {};
loadExDb().then(() => {
  if (typeof appStarted !== 'undefined' && appStarted) renderMiniBar();
  if (typeof appStarted !== 'undefined' && appStarted) {
    renderHomeHero(); renderRoutine(); renderProgressExtras(); renderGymLog();
    if (WO && document.getElementById('wo')) renderWorkout();
  }
});
