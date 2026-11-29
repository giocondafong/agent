import { useState } from 'react';
import { ArrowRight, Feather, Shuffle, Sun, Wind } from 'lucide-react';
import { CAREER_AREAS, ENERGY, MOODS, STATUS, labelOf } from '../data.js';
import {
  activePriorities, attentionSuggestions, currentScores, dayKey, dayLabel, dayMode, ensureToday, fmtDate, isNum,
  lifeScore, pickForToday, todayCheckin, upcoming, useStore, weekKey, wheelInsights,
} from '../store.jsx';
import { LifeWheel } from '../components/charts.jsx';
import { AutoText, Empty, Pills, Progress, Slider10, Tag, textKind } from '../components/ui.jsx';

const CARE = [
  'Un paseo corto, sin destino.', 'Cinco minutos de respiración lenta.', 'Un vaso de agua y algo nutritivo.',
  'Acostarte un poco antes esta noche.', 'Llamar a alguien que te haga sentir en casa.', 'Una oración breve o un minuto de silencio.',
  'Estirarte con calma.', 'Salir a la luz del día unos minutos.',
];

function greeting(name) {
  const h = new Date().getHours();
  const g = h < 6 ? 'Buenas noches' : h < 13 ? 'Buenos días' : h < 20 ? 'Buenas tardes' : 'Buenas noches';
  return name ? `${g}, ${name}` : g;
}

export default function Home({ go }) {
  const { state, update } = useStore();
  const mode = dayMode(state);
  const setMode = m => update(s => { s.settings.calmOverride = { date: dayKey(), mode: m }; });

  return (
    <div className="page home">
      <header className="hero">
        <p className="eyebrow">{fmtDate(new Date(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} · {greeting(state.profile.name)}</p>
        <h1 className="display hero-title">¿Dónde estoy <em>en la vida?</em></h1>
        <p className="lede">Construye una vida que se sienta tan bien como se ve.</p>
        <div className="season">
          <span className="kicker">Mi etapa de vida</span>
          <AutoText className="season-input" value={state.profile.season} placeholder="Describe la etapa que estás viviendo…" onChange={v => update(s => { s.profile.season = v; })} aria-label="Mi etapa de vida" />
        </div>
      </header>

      {mode === 'calm' ? (
        <CalmMode go={go} onExit={() => setMode('normal')} />
      ) : (
        <>
          <Reminder />
          {mode === 'bright' && <BrightMode go={go} />}
          <Snapshot go={go} />
          <Attention go={go} />
          <Priorities go={go} />
        </>
      )}

      <TodayFlow go={go} />

      {mode !== 'calm' && <Upcoming go={go} />}
      {mode !== 'calm' && <SundayNudge go={go} />}
      {mode !== 'calm' && (
        <p className="center muted small">
          <button className="text-btn" onClick={() => setMode('calm')}><Wind size={13} /> Necesito un día más sencillo</button>
        </p>
      )}
    </div>
  );
}

function Reminder() {
  const { state } = useStore();
  const own = state.vision.strengths.map(x => (x.unhealthy || '').replace(/^(Sugerencia|Pregunta):\s*/, '')).filter(Boolean);
  const list = [...state.profile.reminders.map(r => r.text), ...own].filter(Boolean);
  const text = pickForToday(list);
  if (!text) return null;
  return <p className="reminder-line"><Feather size={15} strokeWidth={1.3} /> {text}</p>;
}

/** When the day is heavy: one priority, one small task, one care action, one joy. Nothing else. */
function CalmMode({ go, onExit }) {
  const { state } = useStore();
  const p = activePriorities(state)[0];
  const small = state.items.find(i => ['now', 'next'].includes(i.bucket) && i.energy === 'low' && i.status !== 'done');
  const joy = pickForToday(state.life.joy.map(j => j.text), 3);
  const care = pickForToday(CARE, 1);
  return (
    <section className="calm">
      <p className="kicker">Hoy, solo esto</p>
      <h2 className="section-title">Un día más sencillo</h2>
      <p className="muted">Lo que no aparece aquí puede esperar. No tienes que resolverlo todo hoy.</p>
      <ol className="calm-list">
        <li><span className="kicker">Una prioridad</span>{p ? <><strong>{p.title}</strong>{p.nextAction && <span className="muted"> · {p.nextAction}</span>}</> : <span className="muted">Ninguna hoy. Está bien.</span>}</li>
        <li><span className="kicker">Una tarea pequeña</span>{small ? small.title : <span className="muted">Nada urgente con poca energía. Descansa.</span>}</li>
        <li><span className="kicker">Un gesto de cuidado</span>{care}</li>
        <li><span className="kicker">Algo que disfrutar</span>{joy || <span className="muted">Algo pequeño que te haga sonreír.</span>}</li>
      </ol>
      <div className="row-gap">
        <button className="btn ghost" onClick={() => go('plan')}>Posponer lo no esencial</button>
        <button className="text-btn" onClick={onExit}>Ver todo igualmente</button>
      </div>
    </section>
  );
}

/** When energy is high: one focused task, one meaningful project, one growth activity. */
function BrightMode({ go }) {
  const { state } = useStore();
  const task = state.items.find(i => i.bucket === 'now' && i.energy === 'high' && i.status !== 'done');
  const project = state.projects.find(p => p.status === 'active');
  const focusArea = CAREER_AREAS.find(a => state.career.areas[a.id]?.focus && state.career.areas[a.id]?.next);
  if (!task && !project && !focusArea) return null;
  return (
    <section className="bright">
      <p className="kicker"><Sun size={12} /> Hoy tienes energía</p>
      <div className="bright-grid">
        {task && <button onClick={() => go('plan')}><span className="kicker">Algo que pide foco</span>{task.title}</button>}
        {project && <button onClick={() => go('plan/projects')}><span className="kicker">Un proyecto con sentido</span>{project.title}</button>}
        {focusArea && <button onClick={() => go('map/career')}><span className="kicker">Para crecer · {focusArea.label}</span>{state.career.areas[focusArea.id].next}</button>}
      </div>
    </section>
  );
}

function Snapshot({ go }) {
  const { state } = useStore();
  const scores = currentScores(state);
  const score = lifeScore(scores);
  const ins = wheelInsights(state);
  const today = todayCheckin(state);
  return (
    <section className="snapshot">
      <button className="snap-wheel" onClick={() => go('map')} aria-label="Abrir el mapa de vida">
        {score ? <LifeWheel scores={scores} size={240} /> : <Empty title="Tu rueda espera">Haz tu primera evaluación en el mapa de vida.</Empty>}
      </button>
      <dl className="snap-list">
        <div><dt>Puntuación de vida</dt><dd className="big">{score ? score.toFixed(1) : '—'}<small>{ins?.unrated.length ? ` · ${10 - ins.unrated.length} de 10 áreas evaluadas` : ''}</small></dd></div>
        <div><dt>Paz interior hoy</dt><dd>{isNum(today?.peace) ? `${today.peace}/10` : <span className="muted">Sin check-in todavía</span>}</dd></div>
        {ins && <div><dt>En plenitud</dt><dd>{ins.strongest.name}</dd></div>}
        {ins && <div><dt>Pide atención</dt><dd>{ins.attention[0].name}</dd></div>}
        {state.focus.label && <div><dt>Mi foco de 90 días</dt><dd>{state.focus.label}</dd></div>}
      </dl>
    </section>
  );
}

function Attention({ go }) {
  const { state } = useStore();
  const list = attentionSuggestions(state);
  if (!list.length) return null;
  return (
    <section className="section">
      <div className="section-head"><div><p className="kicker">Sugerencias, no órdenes</p><h2 className="section-title">¿Qué necesita atención?</h2></div></div>
      <ul className="attention">
        {list.map(a => (
          <li key={a.id}><button onClick={() => go(a.go)}><strong>{a.title}</strong><span className="muted small">{a.why}</span><ArrowRight size={14} /></button></li>
        ))}
      </ul>
    </section>
  );
}

function Priorities({ go }) {
  const { state } = useStore();
  const list = activePriorities(state);
  return (
    <section className="section">
      <div className="section-head">
        <div><p className="kicker">{state.focus.label || 'Lo que importa ahora'}</p><h2 className="section-title">Mis 3 prioridades</h2></div>
        <button className="link" onClick={() => go('plan/focus')}>Editar <ArrowRight size={14} /></button>
      </div>
      {list.length === 0 ? (
        <Empty title="Elige como mucho tres">¿Qué importa de verdad en los próximos 90 días? Lo demás puede ir a «Más adelante» sin culpa.</Empty>
      ) : (
        <div className="prio-cards">
          {list.map((p, i) => (
            <article key={p.id} className="prio-card">
              <span className="q-num">{i + 1}</span>
              <h3>{p.title}</h3>
              {p.why && <p className="muted small"><em>Por qué importa:</em> {p.why.replace(/^(Sugerencia|Pregunta):\s*/, '')}</p>}
              {p.nextAction && <p className="next"><span className="kicker">Siguiente paso {textKind(p.nextAction) && <Tag kind={textKind(p.nextAction)} />}</span>{p.nextAction.replace(/^(Sugerencia|Pregunta):\s*/, '')}</p>}
              <Progress value={(p.progress || 0) / 100} tone="forest" />
              <p className="meta small muted">
                {labelOf(STATUS, p.status)}{p.energy ? ` · energía ${labelOf(ENERGY, p.energy).toLowerCase()}` : ''}{p.deadline ? ` · hasta ${dayLabel(p.deadline, { day: 'numeric', month: 'short' })}` : ''}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

/** The daily navigation: check in, identify, focus, enjoy, release. */
function TodayFlow({ go }) {
  const { state, update } = useStore();
  const c = todayCheckin(state) || { moods: [], answers: {}, today: {} };
  const set = fn => update(s => fn(ensureToday(s)));
  const suggestions = attentionSuggestions(state);
  const energy = isNum(c.energy) ? (c.energy <= 3 ? 'low' : c.energy >= 8 ? 'high' : 'medium') : state.settings.energy;
  const candidates = state.items.filter(i => i.bucket === 'now' && i.status !== 'done' && (energy === 'high' || i.energy !== 'high') && (energy !== 'low' || i.energy === 'low'));
  const [joyIdx, setJoyIdx] = useState(0);
  const joys = state.life.joy.map(j => j.text);
  const joy = joys.length ? joys[(joyIdx + new Date().getDate()) % joys.length] : null;

  return (
    <section className="section today-flow">
      <div className="section-head"><div><p className="kicker">Hoy</p><h2 className="section-title">Cinco preguntas, un día a la vez</h2></div>
        <button className="link" onClick={() => go('journal')}>Diario completo <ArrowRight size={14} /></button></div>
      <ol className="steps">
        <li>
          <h3><span>1</span> ¿Cómo me siento?</h3>
          <Pills multiple small value={c.moods} onChange={v => set(x => { x.moods = v; })} options={MOODS} label="Cómo me siento" />
          <div className="sliders">
            <Slider10 label="Energía" value={c.energy} onChange={v => set(x => { x.energy = v; })} />
            <Slider10 label="Paz interior" value={c.peace} onChange={v => set(x => { x.peace = v; })} />
            <Slider10 label="Conexión espiritual" value={c.spirit} onChange={v => set(x => { x.spirit = v; })} />
          </div>
        </li>
        <li>
          <h3><span>2</span> ¿Qué área necesita atención?</h3>
          {suggestions.length ? <p className="muted">{suggestions.map(s => s.title).join(' · ')}</p> : <p className="muted">Nada pide atención especial. Disfrútalo.</p>}
        </li>
        <li>
          <h3><span>3</span> ¿Qué es lo más importante que puedo hacer hoy?</h3>
          <AutoText className="step-input" value={c.today.oneThing} placeholder="Una sola cosa…" onChange={v => set(x => { x.today.oneThing = v; })} aria-label="Lo más importante hoy" />
          {!c.today.oneThing && candidates.length > 0 && (
            <div className="suggest-row">
              <span className="muted small">Según tu energía:</span>
              {candidates.slice(0, 3).map(i => <button key={i.id} className="chip-btn" onClick={() => set(x => { x.today.oneThing = i.title; })}>{i.title}</button>)}
            </div>
          )}
        </li>
        <li>
          <h3><span>4</span> ¿Qué puedo disfrutar hoy, solo porque me hace feliz?</h3>
          <AutoText className="step-input" value={c.today.enjoy} placeholder="Algo que te haga feliz…" onChange={v => set(x => { x.today.enjoy = v; })} aria-label="Algo que disfrutar hoy" />
          {!c.today.enjoy && joy && (
            <div className="suggest-row">
              <button className="chip-btn" onClick={() => set(x => { x.today.enjoy = joy; })}>{joy}</button>
              <button className="icon-btn subtle" onClick={() => setJoyIdx(joyIdx + 1)} aria-label="Otra idea"><Shuffle size={14} /></button>
            </div>
          )}
        </li>
        <li>
          <h3><span>5</span> ¿Qué puedo soltar, posponer o dejar de preocuparme?</h3>
          <AutoText className="step-input" value={c.today.letgo} placeholder="Lo que hoy no me toca cargar…" onChange={v => set(x => { x.today.letgo = v; })} aria-label="Qué puedo soltar" />
        </li>
      </ol>
    </section>
  );
}

function Upcoming({ go }) {
  const { state } = useStore();
  const list = upcoming(state);
  if (!list.length) return null;
  return (
    <section className="section">
      <div className="section-head"><div><p className="kicker">Lo que viene</p><h2 className="section-title">Fechas y eventos</h2></div></div>
      <ul className="upcoming">
        {list.map(u => (
          <li key={u.id}><button onClick={() => go(u.go)}>
            <span className="up-date">{dayLabel(u.date, { day: 'numeric', month: 'short' })}</span>
            <span>{u.title}</span><span className={`pill ${u.kind === 'Pasó la fecha' ? 'warm' : ''}`}>{u.kind}</span>
          </button></li>
        ))}
      </ul>
    </section>
  );
}

function SundayNudge({ go }) {
  const { state } = useStore();
  if (new Date().getDay() !== 0 || state.journal.weekly[weekKey()]) return null;
  return (
    <section className="nudge">
      <p>Es domingo. ¿Te apetece mirar tu semana con calma?</p>
      <button className="btn ghost" onClick={() => go('journal/week')}>Reflexión semanal</button>
    </section>
  );
}
