(() => {
  'use strict';

  const STORAGE_KEY = 'tablero-metas-v1';
  const DEFAULT_AREAS = ['Salud', 'Mente y bienestar', 'Aprendizaje', 'Trabajo', 'Finanzas', 'Relaciones'];

  // ---------- Estado ----------
  const now = new Date();
  let state = load() || {
    title: `Mis metas ${now.getFullYear()}`,
    areas: DEFAULT_AREAS.map(name => ({ id: uid(), name })),
    goals: [],
  };
  let filter = 'all';
  let editingId = null;

  function uid() {
    return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return validate(JSON.parse(raw));
    } catch { return null; }
  }

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* almacenamiento no disponible */ }
  }

  function validate(data) {
    if (!data || !Array.isArray(data.areas) || !Array.isArray(data.goals)) return null;
    return {
      title: String(data.title || 'Mis metas').slice(0, 80),
      areas: data.areas.filter(a => a && a.id && a.name).map(a => ({ id: String(a.id), name: String(a.name).slice(0, 30) })),
      goals: data.goals.filter(g => g && g.id && g.title).map(g => ({
        id: String(g.id),
        title: String(g.title).slice(0, 120),
        area: String(g.area || ''),
        due: typeof g.due === 'string' ? g.due : '',
        type: g.type === 'steps' ? 'steps' : 'number',
        current: Number(g.current) || 0,
        target: Number(g.target) > 0 ? Number(g.target) : 1,
        unit: String(g.unit || '').slice(0, 20),
        steps: Array.isArray(g.steps) ? g.steps.filter(s => s && s.text).map(s => ({ text: String(s.text).slice(0, 200), done: !!s.done })) : [],
        why: String(g.why || '').slice(0, 400),
        created: g.created || new Date().toISOString(),
      })),
    };
  }

  // ---------- Cálculos ----------
  function progress(g) {
    if (g.type === 'steps') {
      if (!g.steps.length) return 0;
      return g.steps.filter(s => s.done).length / g.steps.length;
    }
    return Math.max(0, Math.min(1, g.current / g.target));
  }
  const pct = p => Math.round(p * 100) + '%';
  const avg = list => list.length ? list.reduce((s, g) => s + progress(g), 0) / list.length : 0;
  const areaName = id => (state.areas.find(a => a.id === id) || {}).name || 'Sin área';
  const fmt = n => Number.isInteger(n) ? String(n) : n.toLocaleString('es', { maximumFractionDigits: 2 });

  function trackedYear() {
    const m = String(state.title).match(/\b(20\d\d)\b/);
    return m ? Number(m[1]) : now.getFullYear();
  }

  // ---------- Utilidades DOM ----------
  const $ = sel => document.querySelector(sel);
  function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') node.className = v;
      else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, v === true ? '' : v);
    }
    for (const c of children.flat()) {
      if (c == null || c === false) continue;
      node.append(c instanceof Node ? c : document.createTextNode(String(c)));
    }
    return node;
  }

  // ---------- Render ----------
  function render() {
    const title = $('#title');
    if (document.activeElement !== title) title.textContent = state.title;
    document.title = state.title;

    renderSummary();
    renderAreas();
    renderFilters();
    renderGoals();
  }

  function renderSummary() {
    const total = avg(state.goals);
    $('#stat-total').textContent = pct(total);
    $('#bar-total').style.width = pct(total);
    const done = state.goals.filter(g => progress(g) >= 1).length;
    $('#stat-done').textContent = `${done} / ${state.goals.length}`;

    const year = trackedYear();
    const start = new Date(year, 0, 1);
    const end = new Date(year + 1, 0, 1);
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const dayMs = 86400000;
    let left, elapsed;
    if (today < start) { left = Math.round((end - start) / dayMs); elapsed = 0; }
    else if (today >= end) { left = 0; elapsed = 1; }
    else { left = Math.round((end - today) / dayMs); elapsed = (today - start) / (end - start); }
    $('#stat-days').textContent = left;
    $('#stat-days').previousElementSibling.textContent = `Días que quedan de ${year}`;
    $('#bar-year').style.width = pct(elapsed);
  }

  function renderAreas() {
    const box = $('#areas');
    box.replaceChildren();
    const used = state.areas.filter(a => state.goals.some(g => g.area === a.id));
    const list = used.length ? used : state.areas;
    for (const a of list) {
      const goals = state.goals.filter(g => g.area === a.id);
      const p = avg(goals);
      box.append(el('div', { class: 'area-card' },
        el('div', { class: 'head' },
          el('span', { class: 'name', title: a.name }, a.name),
          el('span', { class: 'pct' }, goals.length ? pct(p) : '—')),
        el('div', { class: 'bar' }, el('span', { style: `width:${pct(p)}` })),
      ));
    }
  }

  function renderFilters() {
    const box = $('#filters');
    box.replaceChildren();
    const opts = [['all', 'Todas'], ['active', 'En curso'], ['done', 'Cumplidas'],
      ...state.areas.filter(a => state.goals.some(g => g.area === a.id)).map(a => [a.id, a.name])];
    if (!opts.some(([v]) => v === filter)) filter = 'all';
    for (const [value, label] of opts) {
      box.append(el('button', {
        class: 'chip', role: 'tab', 'aria-selected': String(filter === value),
        onclick: () => { filter = value; render(); },
      }, label));
    }
  }

  function renderGoals() {
    const box = $('#goals');
    box.replaceChildren();
    let goals = state.goals;
    if (filter === 'active') goals = goals.filter(g => progress(g) < 1);
    else if (filter === 'done') goals = goals.filter(g => progress(g) >= 1);
    else if (filter !== 'all') goals = goals.filter(g => g.area === filter);

    $('#empty').hidden = state.goals.length > 0;
    if (state.goals.length && !goals.length) {
      box.append(el('p', { class: 'hint' }, 'No hay metas en este filtro.'));
    }
    for (const g of goals) box.append(goalCard(g));
  }

  function goalCard(g) {
    const p = progress(g);
    const card = el('article', { class: 'goal' + (p >= 1 ? ' done' : '') });

    card.append(el('div', { class: 'goal-top' },
      el('div', {},
        el('span', { class: 'tag' }, areaName(g.area)),
        el('h3', { style: 'margin-top:8px' }, (p >= 1 ? '✓ ' : '') + g.title)),
      el('button', { class: 'edit', 'aria-label': 'Editar meta', onclick: () => openGoal(g.id) }, 'Editar')));

    if (g.why) card.append(el('p', { class: 'why' }, g.why));

    if (g.type === 'number') {
      const input = el('input', {
        type: 'number', min: '0', step: 'any', value: fmt(g.current), 'aria-label': 'Valor actual',
        onchange: e => { g.current = Math.max(0, Number(e.target.value) || 0); commit(); },
      });
      const stepAmt = g.target >= 100 ? Math.round(g.target / 20) : 1;
      card.append(el('div', { class: 'stepper' },
        el('button', { 'aria-label': 'Restar', onclick: () => { g.current = Math.max(0, g.current - stepAmt); commit(); } }, '−'),
        input,
        el('button', { 'aria-label': 'Sumar', onclick: () => { g.current += stepAmt; commit(); } }, '+'),
        el('span', { class: 'of' }, `de ${fmt(g.target)}${g.unit ? ' ' + g.unit : ''}`)));
    } else if (g.steps.length) {
      const ul = el('ul', { class: 'steps' });
      g.steps.forEach(s => {
        ul.append(el('li', { class: s.done ? 'checked' : '' },
          el('label', {},
            el('input', { type: 'checkbox', checked: s.done, onchange: e => { s.done = e.target.checked; commit(); } }),
            el('span', {}, s.text))));
      });
      card.append(ul);
    }

    card.append(el('div', { class: 'bar' }, el('span', { style: `width:${pct(p)}` })));

    const meta = el('div', { class: 'meta' }, el('span', {}, el('strong', {}, pct(p)), ' completado'));
    if (g.due) {
      const due = new Date(g.due + 'T00:00:00');
      const late = p < 1 && due < new Date(now.getFullYear(), now.getMonth(), now.getDate());
      meta.append(el('span', { class: late ? 'late' : '' },
        (late ? 'Venció el ' : 'Hasta el ') + due.toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' })));
    }
    card.append(meta);
    return card;
  }

  function commit() { save(); render(); }

  // ---------- Diálogo de meta ----------
  const goalDialog = $('#goal-dialog');
  const form = $('#goal-form');

  function syncTypeFields() {
    const type = form.elements.type.value;
    form.querySelectorAll('[data-for]').forEach(n => { n.hidden = n.dataset.for !== type; });
  }
  form.querySelectorAll('input[name=type]').forEach(r => r.addEventListener('change', syncTypeFields));

  function fillAreaSelect(selected) {
    const sel = form.elements.area;
    sel.replaceChildren(...state.areas.map(a => el('option', { value: a.id, selected: a.id === selected }, a.name)));
    if (!state.areas.length) sel.append(el('option', { value: '' }, 'Sin área'));
  }

  function openGoal(id = null) {
    editingId = id;
    const g = state.goals.find(x => x.id === id);
    form.reset();
    $('#goal-dialog-title').textContent = g ? 'Editar meta' : 'Nueva meta';
    $('#delete-goal').hidden = !g;
    fillAreaSelect(g ? g.area : (filter !== 'all' && filter !== 'active' && filter !== 'done' ? filter : state.areas[0]?.id));
    if (g) {
      form.elements.title.value = g.title;
      form.elements.due.value = g.due;
      form.elements.type.value = g.type;
      form.elements.current.value = g.current;
      form.elements.target.value = g.target;
      form.elements.unit.value = g.unit;
      form.elements.steps.value = g.steps.map(s => s.text).join('\n');
      form.elements.why.value = g.why;
    }
    syncTypeFields();
    goalDialog.showModal();
    form.elements.title.focus();
  }

  form.addEventListener('submit', e => {
    if (e.submitter && e.submitter.value !== 'save') return;
    const f = form.elements;
    const title = f.title.value.trim();
    if (!title) { e.preventDefault(); f.title.focus(); return; }
    const existing = state.goals.find(x => x.id === editingId);
    const prevSteps = existing ? existing.steps : [];
    const steps = f.steps.value.split('\n').map(s => s.trim()).filter(Boolean).map(text => ({
      text, done: !!(prevSteps.find(p => p.text === text) || {}).done,
    }));
    const data = {
      title,
      area: f.area.value,
      due: f.due.value,
      type: f.type.value === 'steps' ? 'steps' : 'number',
      current: Math.max(0, Number(f.current.value) || 0),
      target: Number(f.target.value) > 0 ? Number(f.target.value) : 1,
      unit: f.unit.value.trim(),
      steps,
      why: f.why.value.trim(),
    };
    if (existing) Object.assign(existing, data);
    else state.goals.push({ id: uid(), created: new Date().toISOString(), ...data });
    commit();
  });

  $('#delete-goal').addEventListener('click', () => {
    const g = state.goals.find(x => x.id === editingId);
    if (g && confirm(`¿Eliminar la meta «${g.title}»?`)) {
      state.goals = state.goals.filter(x => x.id !== editingId);
      goalDialog.close();
      commit();
    }
  });

  document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => b.closest('dialog').close()));

  // ---------- Diálogo de áreas ----------
  const areasDialog = $('#areas-dialog');

  function renderAreaList() {
    const ul = $('#area-list');
    ul.replaceChildren();
    for (const a of state.areas) {
      const count = state.goals.filter(g => g.area === a.id).length;
      ul.append(el('li', {},
        el('input', { value: a.name, maxlength: '30', 'aria-label': 'Nombre del área',
          onchange: e => { const v = e.target.value.trim(); if (v) { a.name = v; commit(); } else e.target.value = a.name; } }),
        el('button', { type: 'button', 'aria-label': `Quitar ${a.name}`, onclick: () => {
          if (count && !confirm(`«${a.name}» tiene ${count} meta(s). Se quedarán sin área. ¿Quitarla?`)) return;
          state.areas = state.areas.filter(x => x.id !== a.id);
          state.goals.forEach(g => { if (g.area === a.id) g.area = ''; });
          commit(); renderAreaList();
        } }, 'Quitar')));
    }
  }

  function addArea() {
    const input = $('#new-area');
    const name = input.value.trim();
    if (!name) return;
    state.areas.push({ id: uid(), name });
    input.value = '';
    commit(); renderAreaList();
  }
  $('#add-area').addEventListener('click', addArea);
  $('#new-area').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); addArea(); } });

  // ---------- Menú ----------
  const menu = document.querySelector('.menu');
  const closeMenu = () => menu.removeAttribute('open');
  document.addEventListener('click', e => { if (!menu.contains(e.target)) closeMenu(); });

  $('#manage-areas').addEventListener('click', () => { closeMenu(); renderAreaList(); areasDialog.showModal(); });

  $('#export').addEventListener('click', () => {
    closeMenu();
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = el('a', { href: URL.createObjectURL(blob), download: `mis-metas-${new Date().toISOString().slice(0, 10)}.json` });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });

  $('#import').addEventListener('change', async e => {
    closeMenu();
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      const data = validate(JSON.parse(await file.text()));
      if (!data) throw new Error('formato');
      if (!confirm('Esto reemplazará las metas actuales por las de la copia. ¿Continuar?')) return;
      state = data; commit();
    } catch {
      alert('No se pudo leer el archivo. Asegúrate de que es una copia descargada desde este tablero.');
    }
  });

  $('#reset').addEventListener('click', () => {
    closeMenu();
    if (confirm('¿Borrar todas las metas y empezar de cero? Esto no se puede deshacer.')) {
      state = { title: `Mis metas ${now.getFullYear()}`, areas: DEFAULT_AREAS.map(name => ({ id: uid(), name })), goals: [] };
      commit();
    }
  });

  // ---------- Título editable ----------
  const titleEl = $('#title');
  titleEl.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); titleEl.blur(); } });
  titleEl.addEventListener('blur', () => {
    const v = titleEl.textContent.trim().slice(0, 80);
    state.title = v || state.title;
    commit();
  });

  $('#add-goal').addEventListener('click', () => openGoal());
  $('#empty-add').addEventListener('click', () => openGoal());

  render();
})();
