import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { DEFAULT_MANIFESTO, DIMENSIONS, EN_MANIFESTO, HABITS, HEAVY_MOODS, BRIGHT_MOODS, REMINDERS } from './data.js';

const KEY = 'ikigai-life-os-v1';
export const VERSION = 2;

// ---------- dates & ids ----------
export const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
const pad = n => String(n).padStart(2, '0');
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const monthKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
export const parseDay = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d || 1); };
export const LOCALE = 'es-ES';
export const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
export const fmtDate = (d, opts) => cap(d.toLocaleDateString(LOCALE, opts).replace(/\.$/, ''));
export const monthLabel = (k, opts = { month: 'long', year: 'numeric' }) => fmtDate(parseDay(k), opts);
export const dayLabel = (k, opts = { weekday: 'short', month: 'short', day: 'numeric' }) => fmtDate(parseDay(k), opts);
export const shiftMonth = (k, n) => { const d = parseDay(k); d.setMonth(d.getMonth() + n); return monthKey(d); };
export const shiftDay = (k, n) => { const d = parseDay(k); d.setDate(d.getDate() + n); return dayKey(d); };
export const daysBetween = (a, b) => Math.round((parseDay(b) - parseDay(a)) / 86400000);
export const weekDays = (anchor = new Date()) => {
  const d = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate());
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); // Monday
  return Array.from({ length: 7 }, (_, i) => { const x = new Date(d); x.setDate(d.getDate() + i); return dayKey(x); });
};
export const weekKey = (anchor = new Date()) => weekDays(anchor)[0];

// ---------- seed: neutral, contains nothing personal ----------
export function seed() {
  return {
    version: VERSION,
    profile: {
      name: '', season: '', about: '', needMost: '',
      philosophy: 'Quiero construir una vida extraordinaria sin sacrificar mi paz para lograrlo.',
      question: '¿Estoy construyendo una vida que disfruto de verdad, o solo una vida que parece exitosa?',
      reminders: REMINDERS.map(text => ({ id: uid(), text })),
      monthFocus: {},
    },
    vision: { areas: {}, fields: {}, values: [], manifesto: DEFAULT_MANIFESTO, manifestoSuggested: false, strengths: [], blindSpots: [] },
    wheel: { dims: Object.fromEntries(DIMENSIONS.map(d => [d.id, {}])), evaluations: {} },
    focus: { label: '', note: '', priorities: [] },
    items: [],
    projects: [],
    ideas: [],
    events: [],
    journal: { checkins: [], weekly: {}, monthly: {}, customQuestions: [] },
    habits: { list: HABITS.map(h => ({ ...h })), log: {}, weekNotes: {} },
    ikigai: { items: [], meaning: '', patterns: {}, themes: [] },
    life: { joy: [], bucket: [], places: [], memories: [], flow: { answers: {}, activities: [] } },
    health: { log: {}, favorites: [] },
    spirit: { gratitude: {}, entries: [], quotes: [], prompts: {} },
    moai: { prompts: {}, people: [] },
    finances: { currency: '€', months: {}, savings: 0, investments: 0, emergency: { current: 0, target: 0 }, goals: [] },
    career: { vision: '', areas: {}, targets: [], books: [], courses: [], learning: {} },
    admin: { commute: '', documents: [], lists: {} },
    journey: [
      { id: 'q1', name: 'Reconectar', theme: 'Paz, espiritualidad, salud, equilibrio emocional, hogar y autoconocimiento.' },
      { id: 'q2', name: 'Descubrir', theme: 'Propósito, pasiones, fortalezas, exploración, nuevas experiencias y oportunidades.' },
      { id: 'q3', name: 'Construir', theme: 'Carrera, seguridad financiera, relaciones, comunidad y proyectos con sentido.' },
      { id: 'q4', name: 'Alinear', theme: 'Reflexión, evaluar mi vida, simplificar, celebrar y afinar la dirección.' },
    ].map(q => ({ ...q, intentions: [], goals: [], habits: [], experiences: [], feel: '', stop: '', reflection: '' })),
    settings: { energy: 'medium', calmOverride: null },
  };
}

// Fill missing keys so older saves and imports keep working.
function merge(base, data) {
  if (Array.isArray(base)) return Array.isArray(data) ? data : base;
  if (base && typeof base === 'object') {
    if (!data || typeof data !== 'object' || Array.isArray(data)) return base;
    const out = { ...data };
    for (const k of Object.keys(base)) out[k] = k in data ? merge(base[k], data[k]) : base[k];
    return out;
  }
  return data === undefined ? base : data;
}

/** Version 1 (the previous app) → version 2. Keeps everything the user wrote. */
function migrateV1(v1) {
  const s = seed();
  const p = v1.profile || {};
  Object.assign(s.profile, {
    season: p.season || '', about: p.about || '', needMost: p.needMost || '',
    philosophy: p.philosophy || s.profile.philosophy, question: p.question || s.profile.question,
    monthFocus: p.focus || {},
  });
  const v = v1.vision || {};
  s.vision.fields = v.fields || {};
  s.vision.values = v.values || [];
  s.vision.manifesto = v.manifesto === EN_MANIFESTO ? DEFAULT_MANIFESTO : (v.manifesto ?? DEFAULT_MANIFESTO);
  s.vision.manifestoSuggested = !!v.manifestoSuggested;
  s.vision.strengths = (v.strengths || []).map(x => ({ id: x.id || uid(), text: x.text, healthy: '', unhealthy: x.balance || '', tag: x.tag }));
  s.vision.blindSpots = (v.challenges || []).map(x => ({ id: x.id || uid(), text: x.text, response: x.response || '', tag: x.tag }));
  if (v1.wheel) {
    s.wheel.evaluations = v1.wheel.evaluations || {};
    for (const [id, d] of Object.entries(v1.wheel.dims || {})) s.wheel.dims[id] = { notes: d.note || '', ideal: d.ideal || '', next: d.goal || '' };
  }
  s.journal.checkins = (v1.checkins || []).map(c => ({ id: c.id || uid(), date: c.date, moods: c.mood ? [c.mood] : [], answers: { mind: c.note || '' }, today: {} }));
  for (const [m, r] of Object.entries(v1.reflections || {})) {
    s.journal.monthly[m] = { answers: r.answers || {}, peace: r.peace ?? null, spirit: r.spirit ?? null, enjoy: r.enjoy ?? null };
  }
  s.journal.customQuestions = v1.reflectionQuestions || [];
  if (v1.habits) {
    s.habits.log = v1.habits.log || {};
    s.habits.list = s.habits.list.map(h => ({ ...h, note: v1.habits.notes?.[h.id] || '' }));
  }
  if (v1.ikigai) { s.ikigai.items = v1.ikigai.items || []; s.ikigai.meaning = v1.ikigai.meaning || ''; }
  if (v1.flow) {
    s.life.joy = v1.flow.joy || [];
    s.life.bucket = (v1.flow.experiences || []).map(e => ({ ...e, category: 'Aventura' }));
    s.life.flow = { answers: v1.flow.answers || {}, activities: v1.flow.activities || [] };
  }
  if (v1.spirit) s.spirit = merge(s.spirit, v1.spirit);
  if (v1.moai) s.moai = merge(s.moai, v1.moai);
  if (v1.finances) s.finances = merge(s.finances, v1.finances);
  if (v1.growth) {
    s.career.books = v1.growth.books || [];
    s.career.courses = v1.growth.courses || [];
    s.career.learning = v1.growth.learning || {};
    s.career.targets = [...(v1.growth.careerGoals || []), ...(v1.growth.opportunities || [])];
    s.ideas = (v1.growth.projects || []).map(x => ({ id: x.id || uid(), title: x.text, description: '', state: 'captured', nature: 'interesting', notes: '', tag: x.tag, created: new Date().toISOString() }));
  }
  if (v1.plan90?.months?.length) {
    s.focus.label = v1.plan90.start || '';
    s.focus.note = v1.plan90.note || '';
    s.focus.priorities = v1.plan90.months.map(mo => ({
      id: mo.id || uid(), title: mo.title, objective: mo.focus || '', why: '', outcome: '', nextAction: '', status: 'doing',
      deadline: '', energy: 'medium', progress: 0, active: true, actions: mo.items || [],
    })).slice(0, 3);
  }
  if (Array.isArray(v1.journey)) {
    s.journey = s.journey.map((q, i) => ({ ...q, name: v1.journey[i]?.name || q.name, theme: v1.journey[i]?.theme || q.theme, intentions: v1.journey[i]?.goals || [] }));
  }
  return s;
}

export function normalize(data) {
  if (!data || typeof data !== 'object') throw new Error('Not a Life OS backup');
  if (data.version === 1) data = migrateV1(data);
  if (data.version !== VERSION) throw new Error('Unknown version');
  const base = seed();
  base.profile.reminders = []; // keep the user's own list (even if emptied)
  const out = merge(base, data);
  if (!Array.isArray(data.profile?.reminders)) out.profile.reminders = seed().profile.reminders;
  return out;
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return normalize(JSON.parse(raw));
  } catch { /* fall through to seed */ }
  return seed();
}

// ---------- store ----------
const Ctx = createContext(null);

export function StoreProvider({ children }) {
  const [state, setState] = useState(load);
  const [saved, setSaved] = useState(true);
  const timer = useRef();
  const skipSave = useRef(true);
  const dirty = useRef(false);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    if (skipSave.current) { skipSave.current = false; return; }
    setSaved(false);
    dirty.current = true;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      try { localStorage.setItem(KEY, JSON.stringify(state)); dirty.current = false; setSaved(true); } catch { /* storage unavailable */ }
    }, 250);
    return () => clearTimeout(timer.current);
  }, [state]);

  // Flush unsaved keystrokes on close, and adopt changes saved by another open tab.
  useEffect(() => {
    const flush = () => {
      if (!dirty.current) return;
      try { localStorage.setItem(KEY, JSON.stringify(stateRef.current)); dirty.current = false; } catch { /* ignore */ }
    };
    const onStorage = e => {
      if (e.key !== KEY || !e.newValue) return;
      try { clearTimeout(timer.current); dirty.current = false; skipSave.current = true; setState(normalize(JSON.parse(e.newValue))); } catch { /* ignore */ }
    };
    window.addEventListener('pagehide', flush);
    window.addEventListener('storage', onStorage);
    return () => { window.removeEventListener('pagehide', flush); window.removeEventListener('storage', onStorage); };
  }, []);

  const update = useCallback(fn => {
    setState(prev => { const next = structuredClone(prev); fn(next); return next; });
  }, []);
  const replace = useCallback(next => setState(next), []);

  return <Ctx.Provider value={{ state, update, replace, saved }}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);

// ---------- derived: wheel ----------
export const evaluationMonths = state => Object.keys(state.wheel.evaluations).sort();
export function currentEval(state) {
  const months = evaluationMonths(state);
  return months.length ? state.wheel.evaluations[months[months.length - 1]] : null;
}
export const currentScores = state => currentEval(state)?.scores || {};
export const isNum = v => typeof v === 'number' && !Number.isNaN(v);

/** Average across evaluated dimensions only; unevaluated areas never count as zero. */
export function lifeScore(scores) {
  const vals = DIMENSIONS.map(d => scores?.[d.id]).filter(isNum);
  return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
}

export function wheelInsights(state) {
  const months = evaluationMonths(state);
  const ev = currentEval(state);
  const cur = ev?.scores || {};
  const imp = ev?.importance || {};
  const prev = months.length > 1 ? state.wheel.evaluations[months[months.length - 2]].scores : null;
  const rated = DIMENSIONS.filter(d => isNum(cur[d.id]));
  if (!rated.length) return null;
  const by = fn => rated.reduce((best, d) => (fn(d) > fn(best) ? d : best));
  const thriving = rated.filter(d => cur[d.id] >= 8).sort((a, b) => cur[b.id] - cur[a.id]);
  const strongest = by(d => cur[d.id]);
  const weakest = by(d => -cur[d.id]);
  let improved = null;
  if (prev) {
    const deltas = rated.filter(d => isNum(prev[d.id])).map(d => ({ d, delta: cur[d.id] - prev[d.id] })).sort((a, b) => b.delta - a.delta);
    if (deltas[0]?.delta > 0) improved = deltas[0];
  }
  // Attention weighs how far an area is from fulfilled, how much it matters (if known) and any recent dip.
  const weight = d => {
    const gap = 10 - cur[d.id];
    const importance = isNum(imp[d.id]) ? imp[d.id] / 10 : 0.7;
    const dip = prev && isNum(prev[d.id]) ? Math.max(0, prev[d.id] - cur[d.id]) : 0;
    return gap * importance + dip * 1.5;
  };
  const attention = [...rated].sort((a, b) => weight(b) - weight(a));
  // Neglected: it matters a lot to you, and it is getting much less than that.
  const neglected = rated.filter(d => isNum(imp[d.id]) && imp[d.id] - cur[d.id] >= 3);
  const unrated = DIMENSIONS.filter(d => !isNum(cur[d.id]));
  return { strongest, weakest, improved, attention, thriving, neglected, unrated, cur, prev, imp };
}

// ---------- derived: daily state ----------
export const todayCheckin = state => state.journal.checkins.find(c => c.date === dayKey());

/** 'calm' when today's check-in shows overwhelm or very low energy; 'bright' when energy is high. */
export function dayMode(state) {
  const o = state.settings.calmOverride;
  if (o && o.date === dayKey()) return o.mode; // a choice made today, by hand
  const c = todayCheckin(state);
  if (!c) return 'normal';
  const moods = c.moods || [];
  if (moods.some(m => HEAVY_MOODS.includes(m)) || (isNum(c.energy) && c.energy <= 3)) return 'calm';
  if (moods.some(m => BRIGHT_MOODS.includes(m)) || (isNum(c.energy) && c.energy >= 8)) return 'bright';
  return 'normal';
}

export function recentCheckins(state, days = 7) {
  const from = shiftDay(dayKey(), -days + 1);
  return state.journal.checkins.filter(c => c.date >= from);
}

export const avg = arr => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null);

/** Up to three gentle suggestions, each explaining where it comes from. */
export function attentionSuggestions(state) {
  const out = [];
  const ins = wheelInsights(state);
  const recent = recentCheckins(state, 7);
  const energy = avg(recent.map(c => c.energy).filter(isNum));
  const peace = avg(recent.map(c => c.peace).filter(isNum));
  const spirit = avg(recent.map(c => c.spirit).filter(isNum));
  const lonely = recent.filter(c => (c.moods || []).includes('lonely')).length;
  const today = dayKey();
  const overdue = state.items.filter(i => i.due && i.due < today && i.status !== 'done' && i.bucket !== 'letgo');

  if (isNum(energy) && energy <= 4.5) out.push({ id: 'energy', dim: 'health', title: 'Recuperar energía', why: `Tu energía media esta semana es ${energy.toFixed(1)}/10.`, go: 'journal' });
  if (isNum(peace) && peace <= 4.5) out.push({ id: 'peace', title: 'Proteger tu paz', why: `Tu paz interior media esta semana es ${peace.toFixed(1)}/10.`, go: 'journal' });
  if (isNum(spirit) && spirit <= 4.5) out.push({ id: 'spirit', dim: 'spirit', title: 'Reconectar espiritualmente', why: `Tu conexión espiritual media esta semana es ${spirit.toFixed(1)}/10.`, go: 'journal/spirit' });
  if (lonely >= 2) out.push({ id: 'lonely', dim: 'friends', title: 'Buscar conexión', why: `Te sentiste con soledad ${lonely} días esta semana.`, go: 'map/moai' });
  if (overdue.length) out.push({ id: 'overdue', title: 'Revisar compromisos pendientes', why: `${overdue.length} ${overdue.length === 1 ? 'cosa ha pasado' : 'cosas han pasado'} su fecha. Quizá alguna pueda moverse o soltarse.`, go: 'plan' });
  if (ins) {
    for (const d of ins.attention) {
      if (out.length >= 3 || ins.cur[d.id] >= 8) break;
      if (out.some(o => o.dim === d.id)) continue;
      const imp = ins.imp[d.id];
      if (isNum(imp) && imp <= 4) continue; // low score that is not a priority right now
      out.push({ id: 'dim-' + d.id, dim: d.id, title: d.attention, go: 'map',
        why: `Tu rueda: ${ins.cur[d.id]}/10 en ${d.name.toLowerCase()}.` + (isNum(imp) ? ` Importancia: ${imp}/10.` : ' ¿Es prioritaria ahora? Puedes indicarlo en «Importancia».') });
    }
  }
  const inbox = state.items.filter(i => i.bucket === 'inbox').length;
  if (out.length < 3 && inbox >= 8) out.push({ id: 'inbox', title: 'Ordenar la mente con calma', why: `Tienes ${inbox} cosas sin ordenar en la bandeja.`, go: 'plan' });
  return out.slice(0, 3);
}

export function upcoming(state, days = 45) {
  const today = dayKey();
  const until = shiftDay(today, days);
  const list = [
    ...state.events.filter(e => e.date && e.date >= today && e.date <= until).map(e => ({ id: e.id, date: e.date, title: e.title, kind: 'Fecha', go: 'plan/admin' })),
    ...state.items.filter(i => i.due && i.due <= until && i.status !== 'done' && i.bucket !== 'letgo').map(i => ({ id: i.id, date: i.due, title: i.title, kind: i.due < today ? 'Pasó la fecha' : 'Tarea', go: 'plan' })),
    ...state.admin.documents.filter(d => d.expiry && d.expiry <= shiftDay(today, 90)).map(d => ({ id: d.id, date: d.expiry, title: `Caduca: ${d.name}`, kind: 'Documento', go: 'plan/admin' })),
  ];
  return list.sort((a, b) => a.date.localeCompare(b.date)).slice(0, 6);
}

export const activePriorities = state => state.focus.priorities.filter(p => p.active !== false).slice(0, 3);

/** Inside update(): returns today's check-in, creating it if needed. */
export function ensureToday(s) {
  const date = dayKey();
  let c = s.journal.checkins.find(x => x.date === date);
  if (!c) { c = { id: uid(), date, moods: [], energy: null, peace: null, spirit: null, answers: {}, today: {} }; s.journal.checkins.push(c); }
  c.answers = c.answers || {};
  c.today = c.today || {};
  return c;
}

/** Deterministic pick for "today" so the screen doesn't change on every render. */
export const pickForToday = (list, salt = 0) => {
  if (!list.length) return null;
  const d = new Date();
  const n = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000) + salt;
  return list[n % list.length];
};
