/* PotencIA — editores (lo hecho y la rutina) y chat con el coach IA que puede modificar la rutina.
   Usa globals de index.html y entreno.js. */

/* ====================== EDITAR LO QUE YA HICISTE ====================== */
function openEntryEditor(date, entryId, onDone, draftIn) {
  const list = state.gym.logs[date] || [];
  const entry = list.find(e => e.id === entryId);
  if (!entry) return;
  const draft = draftIn || { name: entry.exerciseName, group: entry.group, sets: entry.sets.map(s => ({ ...s })) };
  const ov = openSheet('<div id="ee"></div>');
  const finish = (remove) => {
    const idx = list.findIndex(e => e.id === entryId);
    const clean = draft.sets.filter(st => (Number(st.reps) || 0) > 0);
    closeSheet();
    if (remove || !clean.length) {
      if (idx >= 0) list.splice(idx, 1);
      persistGym();
      if (!document.getElementById('wo')) renderAll();
      if (onDone) onDone(null);
      return;
    }
    entry.exerciseName = draft.name; entry.group = draft.group; entry.sets = clean;
    entry.caloriesBurned = null;
    persistGym();
    estimateGymEntryCalories(date, entry.id);
    if (!document.getElementById('wo')) renderAll();
    if (onDone) onDone(entry);
  };
  const draw = () => {
    ov.querySelector('#ee').innerHTML = `
      <h4>Corregir ejercicio</h4>
      <div class="ed-ex-top" style="margin:10px 0 14px;">${thumbHtml(draft.name)}
        <div class="ed-ex-name" id="ee-name">${escapeHtml(draft.name)}<small>Tocá para cambiar el ejercicio</small></div></div>
      <div class="ed-row" style="margin-bottom:2px;"><span class="ed-lbl">Serie</span><span class="ed-lbl">Reps</span><span class="ed-lbl">Kg</span><span></span></div>
      ${draft.sets.map((st, i) => `<div class="ed-row"><span style="font-weight:800;">${i + 1}</span>
        <input inputmode="numeric" data-k="reps" data-i="${i}" value="${st.reps}">
        <input inputmode="decimal" data-k="weight" data-i="${i}" value="${st.weight}">
        <button class="ed-x" data-del="${i}" aria-label="Borrar serie">✕</button></div>`).join('')}
      <button class="btn secondary" id="ee-add" style="width:100%; margin-top:4px;">+ Agregar serie</button>
      <div class="sheet-actions">
        <button class="btn secondary" id="ee-remove" style="color:var(--danger);">Borrar ejercicio</button>
        <button class="btn" id="ee-save" style="flex:1;">Guardar</button>
      </div>`;
    ov.querySelectorAll('input[data-k]').forEach(inp => {
      inp.oninput = () => { draft.sets[Number(inp.dataset.i)][inp.dataset.k] = Number(String(inp.value).replace(',', '.')) || 0; };
    });
    ov.querySelectorAll('[data-del]').forEach(b => { b.onclick = () => { draft.sets.splice(Number(b.dataset.del), 1); draw(); }; });
    ov.querySelector('#ee-add').onclick = () => { const last = draft.sets[draft.sets.length - 1] || { reps: 10, weight: 0 }; draft.sets.push({ ...last }); draw(); };
    ov.querySelector('#ee-name').onclick = () => {
      openExercisePicker(ex => {
        if (ex) { draft.name = exName(ex); draft.group = groupForMuscles(ex.m); setExMeta(draft.name, { dbId: ex.id }); }
        openEntryEditor(date, entryId, onDone, draft);
      }, draft.name);
    };
    ov.querySelector('#ee-remove').onclick = () => finish(true);
    ov.querySelector('#ee-save').onclick = () => finish(false);
  };
  draw();
}

/* ====================== EDITAR LA RUTINA (por día) ====================== */
function openDayEditor(i, isNew, draftIn) {
  const r = state.gym.currentRoutine || (state.gym.currentRoutine = { splitName: 'Mi rutina', coachNote: '', weekStart: todayStr(), days: [] });
  const src = r.days[i];
  const draft = draftIn || (src && !isNew
    ? { day: src.day, focus: src.focus, exercises: src.exercises.map(e => ({ ...e })) }
    : { day: 'Día ' + (r.days.length + 1), focus: '', exercises: [] });
  const ov = openSheet(`
    <h4>${isNew ? 'Nuevo día' : 'Editar ' + escapeHtml(draft.day)}</h4>
    <div style="display:grid; grid-template-columns: 90px 1fr; gap:8px; margin:10px 0 12px;">
      <div><div class="ed-lbl">Día</div><input class="ed-input" id="de-day" value="${escapeHtml(draft.day)}"></div>
      <div><div class="ed-lbl">Foco</div><input class="ed-input" id="de-focus" placeholder="Ej: Pecho + Tríceps" value="${escapeHtml(draft.focus)}"></div>
    </div>
    <div id="de-list"></div>
    <button class="btn secondary" id="de-add" style="width:100%; margin-top:4px;">+ Agregar ejercicio</button>
    <div class="sheet-actions">
      ${!isNew ? '<button class="btn secondary" id="de-del" style="color:var(--danger);">Borrar día</button>' : ''}
      <button class="btn" id="de-save" style="flex:1;">Guardar</button>
    </div>`);
  const sync = () => { draft.day = ov.querySelector('#de-day').value.trim() || draft.day; draft.focus = ov.querySelector('#de-focus').value.trim(); };
  const drawList = () => {
    ov.querySelector('#de-list').innerHTML = draft.exercises.length ? draft.exercises.map((e, k) => `
      <div class="ed-ex">
        <div class="ed-ex-top">${thumbHtml(e.name)}<div class="ed-ex-name" data-swap="${k}">${escapeHtml(e.name)}<small>${escapeHtml(musclesText(e.name) || 'Tocá para cambiar')}</small></div></div>
        <div class="ed-ex-ctrl">
          <div><div class="ed-lbl">Series</div><input class="ed-input" inputmode="numeric" data-k="sets" data-i="${k}" value="${e.sets}"></div>
          <div><div class="ed-lbl">Reps</div><input class="ed-input" data-k="reps" data-i="${k}" value="${escapeHtml(String(e.reps))}"></div>
          <button class="ed-mini" data-up="${k}" ${k === 0 ? 'disabled' : ''} aria-label="Subir">↑</button>
          <button class="ed-mini" data-down="${k}" ${k === draft.exercises.length - 1 ? 'disabled' : ''} aria-label="Bajar">↓</button>
          <button class="ed-x" data-rm="${k}" aria-label="Sacar">✕</button>
        </div>
      </div>`).join('') : '<div class="empty">Sin ejercicios todavía.</div>';
    ov.querySelectorAll('#de-list input').forEach(inp => {
      inp.oninput = () => { const e = draft.exercises[Number(inp.dataset.i)]; e[inp.dataset.k] = inp.dataset.k === 'sets' ? (Number(inp.value) || 1) : inp.value; };
    });
    ov.querySelectorAll('[data-up]').forEach(b => { b.onclick = () => { const k = Number(b.dataset.up); [draft.exercises[k - 1], draft.exercises[k]] = [draft.exercises[k], draft.exercises[k - 1]]; drawList(); }; });
    ov.querySelectorAll('[data-down]').forEach(b => { b.onclick = () => { const k = Number(b.dataset.down); [draft.exercises[k + 1], draft.exercises[k]] = [draft.exercises[k], draft.exercises[k + 1]]; drawList(); }; });
    ov.querySelectorAll('[data-rm]').forEach(b => { b.onclick = () => { draft.exercises.splice(Number(b.dataset.rm), 1); drawList(); }; });
    ov.querySelectorAll('[data-swap]').forEach(b => {
      b.onclick = () => {
        sync();
        const k = Number(b.dataset.swap);
        openExercisePicker(ex => {
          if (ex) { draft.exercises[k].name = exName(ex); setExMeta(exName(ex), { dbId: ex.id }); }
          openDayEditor(i, isNew, draft);
        }, draft.exercises[k].name);
      };
    });
  };
  ov.querySelector('#de-add').onclick = () => {
    sync();
    openExercisePicker(ex => {
      if (ex) { draft.exercises.push({ name: exName(ex), sets: 3, reps: '8-12', note: '' }); setExMeta(exName(ex), { dbId: ex.id }); }
      openDayEditor(i, isNew, draft);
    });
  };
  const del = ov.querySelector('#de-del');
  if (del) del.onclick = () => { r.days.splice(i, 1); persistGym(); closeSheet(); renderRoutine(); renderHomeHero(); };
  ov.querySelector('#de-save').onclick = () => {
    sync();
    if (!draft.focus) draft.focus = draft.exercises.length ? groupForMuscles((matchExercise(draft.exercises[0].name) || {}).m) : 'Libre';
    if (isNew) r.days.push(draft); else r.days[i] = draft;
    persistGym(); closeSheet(); renderRoutine(); renderHomeHero();
    toast('Rutina guardada');
  };
  drawList();
}

/* ====================== COACH IA ====================== */
function coachContext() {
  const today = todayStr();
  const r = state.gym.currentRoutine;
  const routineTxt = r && r.days && r.days.length
    ? r.days.map((d, i) => `[día ${i}] ${d.day} — ${d.focus}: ` + d.exercises.map((e, k) => `(${k}) ${e.name} ${e.sets}x${e.reps}`).join('; ')).join(' | ')
    : 'sin rutina';
  const recent = [];
  for (let k = 0; k < 21; k++) {
    const d = addDaysStr(today, -k);
    const g = state.gym.logs[d] || [], sp = state.gym.sportLogs[d] || [];
    if (g.length) recent.push(d + ' gym: ' + g.map(en => en.exerciseName + ' ' + en.sets.map(s => s.reps + 'x' + s.weight).join(',')).join('; '));
    if (sp.length) recent.push(d + ' deporte: ' + sp.map(x => x.sport + ' ' + x.durationMin + 'min RPE' + x.rpe).join('; '));
  }
  const recs = computeRecords().slice(0, 10).map(x => `${x.name} ${x.weight}kg x${x.reps} (${x.date})`).join('; ');
  const mus = Object.entries(weeklyMuscleSets(today)).map(([m, v]) => muscleEs(m) + ' ' + Math.round(v)).join(', ');
  const kg = lastLoggedWeight();
  return `Hoy es ${today}. Peso corporal: ${kg ? kg + ' kg' : 'sin dato'}. Rutina actual: ${routineTxt}. `
    + `Entrenamientos de las últimas 3 semanas: ${recent.join(' || ') || 'ninguno'}. Récords: ${recs || 'ninguno'}. `
    + `Series por músculo esta semana: ${mus || 'ninguna'}.`;
}
function routineIndexed() {
  const r = state.gym.currentRoutine;
  if (!r) return null;
  return { splitName: r.splitName, days: r.days.map(d => ({ day: d.day, focus: d.focus, exercises: d.exercises.map(e => ({ name: e.name, sets: e.sets, reps: e.reps })) })) };
}
// Aplica los cambios que propone el coach sobre una copia de la rutina
function applyCoachChanges(changes) {
  let r = JSON.parse(JSON.stringify(state.gym.currentRoutine || { splitName: 'Mi rutina', coachNote: '', weekStart: todayStr(), days: [] }));
  const valid = (d) => Number.isInteger(d) && d >= 0 && d < r.days.length;
  const ex = (e) => ({ name: String(e.name || 'Ejercicio'), sets: Number(e.sets) || 3, reps: String(e.reps || '8-12'), note: e.note || '' });
  const set = changes.find(c => c.op === 'setRoutine');
  if (set && Array.isArray(set.days)) {
    r = { splitName: set.splitName || r.splitName, coachNote: set.coachNote || '', weekStart: todayStr(), days: set.days.map((d, i) => ({ day: d.day || 'Día ' + (i + 1), focus: d.focus || '', exercises: (d.exercises || []).map(ex) })) };
  }
  changes.filter(c => c.op === 'update' && valid(c.day)).forEach(c => {
    const e = r.days[c.day].exercises[c.index]; if (!e) return;
    if (c.name) e.name = String(c.name); if (c.sets) e.sets = Number(c.sets) || e.sets; if (c.reps) e.reps = String(c.reps);
  });
  changes.filter(c => c.op === 'focus' && valid(c.day)).forEach(c => { r.days[c.day].focus = String(c.focus || r.days[c.day].focus); });
  changes.filter(c => c.op === 'replaceDay' && valid(c.day)).forEach(c => { r.days[c.day] = { day: c.dayName || r.days[c.day].day, focus: c.focus || r.days[c.day].focus, exercises: (c.exercises || []).map(ex) }; });
  // borrar de atrás para adelante para que no se corran los índices
  changes.filter(c => c.op === 'remove' && valid(c.day)).sort((a, b) => b.day - a.day || b.index - a.index).forEach(c => { r.days[c.day].exercises.splice(c.index, 1); });
  changes.filter(c => c.op === 'add' && valid(c.day) && c.exercise).forEach(c => {
    const list = r.days[c.day].exercises;
    const pos = Number.isInteger(c.position) ? Math.max(0, Math.min(list.length, c.position)) : list.length;
    list.splice(pos, 0, ex(c.exercise));
  });
  changes.filter(c => c.op === 'removeDay' && valid(c.day)).sort((a, b) => b.day - a.day).forEach(c => { r.days.splice(c.day, 1); });
  changes.filter(c => c.op === 'addDay').forEach(c => { r.days.push({ day: c.dayName || 'Día ' + (r.days.length + 1), focus: c.focus || '', exercises: (c.exercises || []).map(ex) }); });
  r.days.forEach((d, i) => { if (!d.day) d.day = 'Día ' + (i + 1); });
  return r;
}

const COACH_SUGGESTIONS = ['¿Cómo vengo esta semana?', 'Haceme la rutina más corta', 'Cambiá un ejercicio por otro', 'Me molesta el hombro, ¿qué ajusto?', 'Sumale más piernas a la rutina'];
let coachBusy = false;
function coachHistory() { if (!state.gym.coachChat) state.gym.coachChat = []; return state.gym.coachChat; }
function openCoach(prefill) {
  const ov = openSheet(`
    <div style="display:flex; justify-content:space-between; align-items:center;"><h4>Coach IA</h4>
      <button class="wo-ghost" id="co-clear" style="padding:4px;">Borrar chat</button></div>
    <div class="today-sub" style="margin-bottom:8px;">Preguntale lo que quieras o pedile cambios: te propone los ajustes a la rutina y vos decidís si se aplican.</div>
    <div class="co-msgs" id="co-msgs"></div>
    <div class="picker-chips" id="co-sug">${COACH_SUGGESTIONS.map(q => `<button class="chip">${escapeHtml(q)}</button>`).join('')}</div>
    <div class="co-input"><textarea id="co-q" rows="1" placeholder="Escribile al coach…">${escapeHtml(prefill || '')}</textarea><button class="btn" id="co-send">Enviar</button></div>`);
  ov.querySelector('.sheet').classList.add('sheet-tall');
  const msgs = ov.querySelector('#co-msgs');
  const draw = () => {
    const h = coachHistory();
    msgs.innerHTML = h.length ? h.map((m, i) => {
      if (m.role === 'user') return `<div class="co-b user">${escapeHtml(m.content)}</div>`;
      const ch = m.changes && m.changes.length ? `<div class="co-change">
          <div class="co-change-t">Cambios propuestos a la rutina</div>
          <ul>${(m.changeSummary && m.changeSummary.length ? m.changeSummary : ['Ajustes en la rutina']).map(x => `<li>${escapeHtml(x)}</li>`).join('')}</ul>
          ${m.applied ? '<div class="co-ok">✓ Aplicados</div>' : m.discarded ? '<div class="today-sub">Descartados</div>'
            : `<div style="display:flex; gap:8px; margin-top:8px;"><button class="btn" data-apply="${i}" style="flex:1;">Aplicar</button><button class="btn secondary" data-discard="${i}">Descartar</button></div>`}
        </div>` : '';
      return `<div class="co-b bot">${escapeHtml(m.content)}${ch}</div>`;
    }).join('') : '<div class="empty" style="padding:18px 0;">Ej: "cambiame el press militar por algo con mancuernas" o "armame una rutina de 3 días para fuerza".</div>';
    msgs.querySelectorAll('[data-apply]').forEach(b => {
      b.onclick = () => {
        const m = coachHistory()[Number(b.dataset.apply)];
        state.gym.currentRoutine = applyCoachChanges(m.changes);
        m.applied = true; persistGym();
        renderRoutine(); renderHomeHero(); draw(); toast('Rutina actualizada');
        if (typeof checkAchievements === 'function') checkAchievements({ session: true });
      };
    });
    msgs.querySelectorAll('[data-discard]').forEach(b => { b.onclick = () => { coachHistory()[Number(b.dataset.discard)].discarded = true; persistGym(); draw(); }; });
    msgs.scrollTop = msgs.scrollHeight;
  };
  const send = async (q) => {
    q = (q || '').trim();
    if (!q || coachBusy) return;
    coachBusy = true;
    const h = coachHistory();
    h.push({ role: 'user', content: q });
    draw();
    msgs.insertAdjacentHTML('beforeend', '<div class="co-b bot co-typing"><span></span><span></span><span></span></div>');
    msgs.scrollTop = msgs.scrollHeight;
    try {
      const names = EXDB ? EXDB.exercises.filter(e => e.es).map(e => e.es) : [];
      const res = await callAiFunction({
        action: 'coach', question: q, context: coachContext(), routine: routineIndexed(), exerciseNames: names,
        history: h.slice(-11, -1).map(m => ({ role: m.role, content: m.content }))
      });
      h.push({ role: 'assistant', content: (res && res.answer) || 'No pude responder ahora.', changes: Array.isArray(res && res.changes) ? res.changes : [], changeSummary: (res && res.changeSummary) || [] });
    } catch (e) {
      h.push({ role: 'assistant', content: 'No pude conectarme con el coach: ' + e.message });
    }
    while (h.length > 40) h.shift();
    persistGym();
    coachBusy = false;
    draw();
  };
  const ta = ov.querySelector('#co-q');
  ta.oninput = () => { ta.style.height = 'auto'; ta.style.height = Math.min(110, ta.scrollHeight) + 'px'; };
  ov.querySelector('#co-send').onclick = () => { const q = ta.value; ta.value = ''; ta.oninput(); send(q); };
  ta.onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ov.querySelector('#co-send').click(); } };
  ov.querySelectorAll('#co-sug .chip').forEach(c => { c.onclick = () => send(c.textContent); });
  ov.querySelector('#co-clear').onclick = () => { state.gym.coachChat = []; persistGym(); draw(); };
  draw();
}
function renderCoachFab() {
  if (document.getElementById('coach-fab')) return;
  const b = document.createElement('button');
  b.id = 'coach-fab'; b.className = 'coach-fab'; b.setAttribute('aria-label', 'Coach IA');
  b.innerHTML = '<span>IA</span>';
  b.onclick = () => openCoach();
  document.body.appendChild(b);
}
