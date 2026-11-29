import { useEffect, useState } from 'react';
import { ArrowRight, Feather } from 'lucide-react';
import { MOODS, REFLECTIONS, SEASONS, HABITS } from '../data.js';
import { currentScores, dayKey, dayLabel, fmtDate, lifeScore, monthKey, monthLabel, uid, useStore, weekDays, wheelInsights } from '../store.jsx';
import { LifeWheel } from '../components/charts.jsx';
import { AutoText, DeleteButton, Section } from '../components/ui.jsx';

function dayOfYear(d = new Date()) {
  return Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000);
}

export default function Dashboard({ go }) {
  const { state, update } = useStore();
  const today = dayKey();
  const month = monthKey();
  const scores = currentScores(state);
  const score = lifeScore(scores);
  const ins = wheelInsights(state);
  const reflection = REFLECTIONS[dayOfYear() % REFLECTIONS.length];
  // On alternate days, show one of her own strength balances instead of a general reflection.
  const balances = state.vision.strengths.map(x => (x.balance || '').replace(/^(Sugerencia|Pregunta):\s*/, '')).filter(Boolean);
  const reminder = balances.length && dayOfYear() % 2 === 0 ? balances[Math.floor(dayOfYear() / 2) % balances.length] : null;
  const todays = state.checkins.find(c => c.date === today);
  const enjoy = Object.entries(state.reflections).sort(([a], [b]) => b.localeCompare(a)).find(([, r]) => typeof r.enjoy === 'number');
  const week = weekDays();
  const practiced = week.reduce((n, d) => n + (state.habits.log[d]?.length || 0), 0);

  return (
    <div className="page dashboard">
      <header className="hero">
        <p className="eyebrow">{fmtDate(new Date(), { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>
        <h1 className="display hero-title">Tu vida no es una carrera.<br /><em>Es una vida para vivirla.</em></h1>
        <p className="lede">Construye una vida que se sienta tan bien como se ve.</p>
      </header>

      {state.profile.philosophy && (
        <p className="philosophy"><span className="kicker">Mi filosofía</span>{state.profile.philosophy}</p>
      )}

      <div className="dash-strip">
        <div className="strip-item">
          <span className="kicker">Etapa de vida</span>
          <AutoText
            className="season-input"
            value={state.profile.season}
            placeholder={SEASONS[0]}
            onChange={v => update(s => { s.profile.season = v; })}
            aria-label="Etapa de vida actual"
          />
        </div>
        <div className="strip-item wide">
          <span className="kicker">{reminder ? 'Un recordatorio para ti' : 'Reflexión del día'}</span>
          <p className="reflection"><Feather size={14} strokeWidth={1.3} /> {reminder || reflection}</p>
        </div>
      </div>

      <div className="dash-grid">
        <Section className="wheel-glance" kicker="Rueda de la vida" title="Dónde está mi vida hoy">
          <div className="glance">
            <button className="glance-wheel" onClick={() => go('wheel')} aria-label="Abrir la rueda de la vida">
              <LifeWheel scores={scores} size={300} />
            </button>
            <div className="glance-side">
              <div className="score-block">
                <span className="score-num">{score ? score.toFixed(1) : '—'}</span>
                <span className="score-label">Puntuación de vida<br /><small>media de las áreas que he evaluado</small></span>
              </div>
              {ins && (
                <dl className="insights compact">
                  <div><dt>En plenitud</dt><dd>{ins.strongest.name}</dd></div>
                  <div><dt>Pide un cuidado amable</dt><dd>{ins.attention.name}</dd></div>
                  {ins.unrated.length > 0 && <div><dt>Sin explorar todavía</dt><dd>{ins.unrated.map(d => d.name).join(', ')}</dd></div>}
                </dl>
              )}
              <button className="link" onClick={() => go('wheel')}>Abrir mi rueda <ArrowRight size={14} /></button>
            </div>
          </div>
        </Section>

        <div className="dash-col">
          <Section kicker={monthLabel(month)} title="Mi foco este mes" className="focus">
            <textarea
              className="focus-input serif-input"
              rows={2}
              value={state.profile.focus[month] || ''}
              placeholder="Una intención para este mes…"
              onChange={e => update(s => { s.profile.focus[month] = e.target.value; })}
              aria-label="Foco principal de este mes"
            />
            {state.profile.needMost && <p className="muted small">Lo que más necesito ahora: <em>{state.profile.needMost}</em></p>}
          </Section>

          <Section kicker="La pregunta que me guía" title={state.profile.question} className="enjoy">
            {enjoy ? (
              <p className="enjoy-score"><span>{enjoy[1].enjoy}</span>/10 <small>en {monthLabel(enjoy[0], { month: 'long' }).toLowerCase()}</small></p>
            ) : (
              <p className="muted">Respóndela con calma al final de cada mes, en tu reflexión.</p>
            )}
            <button className="link" onClick={() => go('reflection')}>Reflexión mensual <ArrowRight size={14} /></button>
          </Section>

          <Section kicker="Esta semana" title="Prácticas ikigai" className="enjoy">
            <p className="muted">{practiced ? `Esta semana volviste a tus prácticas ${practiced} ${practiced === 1 ? 'vez' : 'veces'}.` : 'Una semana nueva. Empieza por la práctica que más te llame.'}</p>
            <div className="mini-week">
              {week.map(d => {
                const n = state.habits.log[d]?.length || 0;
                return <span key={d} title={`${dayLabel(d)}: ${n} de ${HABITS.length}`} style={{ '--fill': n / HABITS.length }} className={d === today ? 'today' : ''}>{dayLabel(d, { weekday: 'narrow' })}</span>;
              })}
            </div>
            <button className="link" onClick={() => go('habits')}>Prácticas de hoy <ArrowRight size={14} /></button>
          </Section>
        </div>
      </div>

      <CheckIn key={todays?.id || 'new'} existing={todays} />
      <RecentCheckins />
    </div>
  );
}

function CheckIn({ existing }) {
  const { update } = useStore();
  const [mood, setMood] = useState(existing?.mood || null);
  const [note, setNote] = useState(existing?.note || '');
  const [done, setDone] = useState(false);
  useEffect(() => { if (done) { const t = setTimeout(() => setDone(false), 2400); return () => clearTimeout(t); } }, [done]);

  const save = () => {
    if (!mood && !note.trim()) return;
    const date = dayKey();
    update(s => {
      const c = s.checkins.find(x => x.date === date);
      if (c) Object.assign(c, { mood, note, updatedAt: new Date().toISOString() });
      else s.checkins.push({ id: uid(), date, mood, note, createdAt: new Date().toISOString() });
    });
    setDone(true);
  };

  return (
    <Section kicker="Check-in diario" title="¿Cómo te sientes hoy?" className="checkin">
      <div className="mood-row" role="radiogroup" aria-label="Estado de ánimo">
        {MOODS.map(m => (
          <button key={m.id} role="radio" aria-checked={mood === m.id} className={`mood ${m.tone} ${mood === m.id ? 'on' : ''}`} onClick={() => setMood(mood === m.id ? null : m.id)}>
            {m.label}
          </button>
        ))}
      </div>
      <textarea className="serif-input checkin-note" rows={3} value={note} onChange={e => setNote(e.target.value)} placeholder="¿Qué tengo en mente hoy?" aria-label="¿Qué tengo en mente hoy?" />
      <div className="row-end">
        {done && <span className="saved-note">Guardado el {dayLabel(dayKey(), { day: 'numeric', month: 'long' })}</span>}
        <button className="btn primary" onClick={save} disabled={!mood && !note.trim()}>{existing ? 'Actualizar el check-in de hoy' : 'Guardar check-in'}</button>
      </div>
    </Section>
  );
}

function RecentCheckins() {
  const { state, update } = useStore();
  const [editing, setEditing] = useState(null);
  const list = [...state.checkins].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 14);
  if (!list.length) return null;
  const moodLabel = id => MOODS.find(m => m.id === id)?.label;
  return (
    <Section kicker="Días recientes" title="Mis check-ins">
      <ul className="entries">
        {list.map(c => (
          <li key={c.id} className="entry">
            <div className="entry-head">
              <span className="entry-date">{dayLabel(c.date, { weekday: 'long', month: 'short', day: 'numeric' })}</span>
              {c.mood && <span className="pill">{moodLabel(c.mood)}</span>}
              <span className="spacer" />
              <button className="text-btn" onClick={() => setEditing(editing === c.id ? null : c.id)}>{editing === c.id ? 'Listo' : 'Editar'}</button>
              <DeleteButton onClick={() => confirm('¿Eliminar este check-in?') && update(s => { s.checkins = s.checkins.filter(x => x.id !== c.id); })} />
            </div>
            {editing === c.id ? (
              <>
                <div className="mood-row small">
                  {MOODS.map(m => (
                    <button key={m.id} className={`mood ${m.tone} ${c.mood === m.id ? 'on' : ''}`} onClick={() => update(s => { s.checkins.find(x => x.id === c.id).mood = m.id; })}>{m.label}</button>
                  ))}
                </div>
                <textarea className="serif-input" rows={3} value={c.note} onChange={e => update(s => { s.checkins.find(x => x.id === c.id).note = e.target.value; })} aria-label="Editar nota" />
              </>
            ) : c.note && <p className="entry-text">{c.note}</p>}
          </li>
        ))}
      </ul>
    </Section>
  );
}
