import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { DEFAULT_MANIFESTO, DIMENSIONS, EN_MANIFESTO, LEGACY_TRANSLATIONS } from './data.js';

const KEY = 'ikigai-life-os-v1';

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
export const weekDays = (anchor = new Date()) => {
  const d = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate());
  const offset = (d.getDay() + 6) % 7; // Monday start
  d.setDate(d.getDate() - offset);
  return Array.from({ length: 7 }, (_, i) => { const x = new Date(d); x.setDate(d.getDate() + i); return dayKey(x); });
};

// ---------- seed ----------
export function seed() {
  const m = monthKey();
  const scores = { health: 6.5, growth: 9, family: null, romance: 5.5, friends: 7.5, finances: 6.5, career: 9, joy: 7.5, spirit: 6, purpose: 8 };
  const dims = Object.fromEntries(DIMENSIONS.map(d => [d.id, { note: '', ideal: '', goal: '' }]));
  dims.spirit.note = 'Creo, pero me he desconectado un poco.';
  dims.purpose.note = 'Tengo una dirección, pero todavía la estoy descubriendo.';
  return {
    version: 1,
    profile: {
      season: 'Una etapa de reconexión',
      needMost: 'Paz interior y equilibrio.',
      focus: { [m]: 'Paz interior y equilibrio' },
      about: '',
      philosophy: 'Quiero construir una vida extraordinaria sin sacrificar mi paz para lograrlo.',
      question: '¿Estoy construyendo una vida que disfruto de verdad, o solo una vida que parece exitosa?',
    },
    checkins: [],
    wheel: { dims, evaluations: { [m]: { scores, savedAt: new Date().toISOString() } } },
    ikigai: { items: [], meaning: '' },
    vision: {
      fields: { vision: 'Quiero construir una vida extraordinaria, pero no quiero sacrificar mi paz para lograrlo.' },
      values: ['Paz', 'Crecimiento', 'Fe', 'Amor', 'Contribución'],
      manifesto: DEFAULT_MANIFESTO,
      manifestoSuggested: false,
      strengths: [],
      challenges: [],
    },
    habits: { notes: {}, log: {} },
    flow: { answers: {}, activities: [], joy: [], experiences: [] },
    spirit: { entries: [], gratitude: {}, quotes: [], prompts: {} },
    moai: { prompts: {}, people: [] },
    finances: { currency: '$', months: {}, savings: 0, investments: 0, emergency: { current: 0, target: 0 }, goals: [] },
    growth: { careerGoals: [], skills: [], books: [], courses: [], projects: [], opportunities: [], learning: {} },
    reflections: {},
    reflectionQuestions: [],
    priorities: [],
    plan90: { start: '', note: '', months: [] },
    journey: [
      { id: 'q1', name: 'Reconectar', theme: 'Espiritualidad, salud, paz, autoconocimiento.', goals: [] },
      { id: 'q2', name: 'Descubrir', theme: 'Ikigai, pasiones, fortalezas, nuevas experiencias.', goals: [] },
      { id: 'q3', name: 'Construir', theme: 'Relaciones, seguridad financiera, proyectos con sentido.', goals: [] },
      { id: 'q4', name: 'Alinear', theme: 'Evaluar mi vida, simplificar, afinar mi propósito.', goals: [] },
    ],
  };
}

// Fill any missing keys so older saves and imports keep working.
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

export function normalize(data) {
  if (!data || typeof data !== 'object' || data.version !== 1) throw new Error('Not a Life OS backup');
  data = translateLegacy(data);
  const base = seed();
  // Collections keyed by user data must not be re-seeded.
  base.wheel.evaluations = {};
  base.profile.focus = {};
  base.vision.fields = {};
  return merge(base, data);
}

// Saved data from the English version: translate default texts that were never edited.
function translateLegacy(data) {
  const t = v => (typeof v === 'string' && LEGACY_TRANSLATIONS[v]) || v;
  const d = structuredClone(data);
  if (d.profile) {
    d.profile.season = t(d.profile.season);
    d.profile.needMost = t(d.profile.needMost);
    if (d.profile.focus) for (const k of Object.keys(d.profile.focus)) d.profile.focus[k] = t(d.profile.focus[k]);
  }
  if (d.wheel?.dims) for (const k of Object.keys(d.wheel.dims)) d.wheel.dims[k].note = t(d.wheel.dims[k].note);
  if (d.vision) {
    if (d.vision.manifesto === EN_MANIFESTO) d.vision.manifesto = DEFAULT_MANIFESTO;
    if (d.vision.fields?.vision) d.vision.fields.vision = t(d.vision.fields.vision);
    if (Array.isArray(d.vision.values)) d.vision.values = d.vision.values.map(t);
  }
  if (Array.isArray(d.journey)) d.journey.forEach(q => { q.name = t(q.name); q.theme = t(q.theme); });
  return d;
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
  const skipSave = useRef(true); // nothing to save on first render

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

  const stateRef = useRef(state);
  stateRef.current = state;
  const dirty = useRef(false);

  // Flush unsaved keystrokes on tab close, and adopt changes saved by another open tab
  // so two tabs never overwrite each other.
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

// ---------- wheel helpers ----------
export function evaluationMonths(state) {
  return Object.keys(state.wheel.evaluations).sort();
}

export function currentScores(state) {
  const months = evaluationMonths(state);
  return months.length ? state.wheel.evaluations[months[months.length - 1]].scores : {};
}

export function lifeScore(scores) {
  const vals = DIMENSIONS.map(d => scores?.[d.id]).filter(v => typeof v === 'number');
  return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
}

export function wheelInsights(state) {
  const months = evaluationMonths(state);
  const cur = currentScores(state);
  const prev = months.length > 1 ? state.wheel.evaluations[months[months.length - 2]].scores : null;
  const rated = DIMENSIONS.filter(d => typeof cur[d.id] === 'number');
  if (!rated.length) return null;
  const by = fn => rated.reduce((best, d) => (fn(d) > fn(best) ? d : best));
  const strongest = by(d => cur[d.id]);
  const weakest = by(d => -cur[d.id]);
  let improved = null;
  if (prev) {
    const deltas = rated.filter(d => typeof prev[d.id] === 'number').map(d => ({ d, delta: cur[d.id] - prev[d.id] }));
    const top = deltas.sort((a, b) => b.delta - a.delta)[0];
    if (top && top.delta > 0) improved = top;
  }
  // Attention: low score weighs most; a recent dip adds weight.
  const attention = by(d => {
    const dip = prev && typeof prev[d.id] === 'number' ? Math.max(0, prev[d.id] - cur[d.id]) : 0;
    return (10 - cur[d.id]) + dip * 1.5;
  });
  const unrated = DIMENSIONS.filter(d => typeof cur[d.id] !== 'number');
  return { strongest, weakest, improved, attention, unrated, cur, prev };
}
