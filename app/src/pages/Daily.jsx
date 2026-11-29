import { useState } from 'react';
import { ChevronLeft, ChevronRight, NotebookPen } from 'lucide-react';
import { DAILY_PROMPTS, MOODS } from '../data.js';
import { avg, dayKey, dayLabel, isNum, shiftDay, uid, useStore } from '../store.jsx';
import { LineChart } from '../components/charts.jsx';
import { DeleteButton, Empty, Field, Pills, Section, Slider10 } from '../components/ui.jsx';

export function Daily() {
  const { state, update } = useStore();
  const today = dayKey();
  const [day, setDay] = useState(today);
  const c = state.journal.checkins.find(x => x.date === day) || { moods: [], answers: {}, today: {} };
  const set = fn => update(s => {
    let x = s.journal.checkins.find(y => y.date === day);
    if (!x) { x = { id: uid(), date: day, moods: [], energy: null, peace: null, spirit: null, answers: {}, today: {} }; s.journal.checkins.push(x); }
    x.answers = x.answers || {}; x.today = x.today || {};
    fn(x);
  });

  return (
    <>
      <div className="day-nav">
        <button className="icon-btn" onClick={() => setDay(shiftDay(day, -1))} aria-label="Día anterior"><ChevronLeft size={18} strokeWidth={1.4} /></button>
        <span className="day-title">{day === today ? 'Hoy' : dayLabel(day, { weekday: 'long' })} <small>{dayLabel(day, { day: 'numeric', month: 'long' })}</small></span>
        <button className="icon-btn" onClick={() => setDay(shiftDay(day, 1))} disabled={day >= today} aria-label="Día siguiente"><ChevronRight size={18} strokeWidth={1.4} /></button>
        {day !== today && <button className="text-btn" onClick={() => setDay(today)}>Volver a hoy</button>}
      </div>

      <Section kicker="Check-in" title="¿Cómo me siento?">
        <Pills multiple value={c.moods} onChange={v => set(x => { x.moods = v; })} options={MOODS} label="Estado de ánimo" />
        <div className="sliders">
          <Slider10 label="Energía" value={c.energy} onChange={v => set(x => { x.energy = v; })} />
          <Slider10 label="Paz interior" value={c.peace} onChange={v => set(x => { x.peace = v; })} />
          <Slider10 label="Conexión espiritual" value={c.spirit} onChange={v => set(x => { x.spirit = v; })} />
        </div>
      </Section>

      <Section kicker="Si te apetece" title="Preguntas para escribir">
        <div className="grid-2">
          {DAILY_PROMPTS.map(p => (
            <Field key={p.id} label={p.q} value={c.answers[p.id]} onChange={v => set(x => { x.answers[p.id] = v; })} rows={2} serif />
          ))}
        </div>
      </Section>

      {(c.today?.oneThing || c.today?.enjoy || c.today?.letgo) && (
        <Section kicker="Desde Inicio" title="Mi día en tres líneas">
          <dl className="insights compact">
            {c.today.oneThing && <div><dt>Lo más importante</dt><dd>{c.today.oneThing}</dd></div>}
            {c.today.enjoy && <div><dt>Algo que disfrutar</dt><dd>{c.today.enjoy}</dd></div>}
            {c.today.letgo && <div><dt>Lo que suelto</dt><dd>{c.today.letgo}</dd></div>}
          </dl>
        </Section>
      )}
    </>
  );
}

/** History and patterns: only aggregates of what was actually written. */
export function History() {
  const { state, update } = useStore();
  const [range, setRange] = useState(30);
  const today = dayKey();
  const days = Array.from({ length: range }, (_, i) => shiftDay(today, i - range + 1));
  const byDay = Object.fromEntries(state.journal.checkins.map(c => [c.date, c]));
  const inRange = state.journal.checkins.filter(c => c.date >= days[0]);
  const series = [
    { id: 'energy', label: 'Energía', color: 'var(--clay)', values: days.map(d => byDay[d]?.energy ?? null) },
    { id: 'peace', label: 'Paz interior', color: 'var(--forest)', bold: true, values: days.map(d => byDay[d]?.peace ?? null) },
    { id: 'spirit', label: 'Conexión espiritual', color: 'var(--sage)', values: days.map(d => byDay[d]?.spirit ?? null) },
  ];
  const hasScales = series.some(s => s.values.some(isNum));
  const moodCount = {};
  inRange.forEach(c => (c.moods || []).forEach(m => { moodCount[m] = (moodCount[m] || 0) + 1; }));
  const moodList = Object.entries(moodCount).sort((a, b) => b[1] - a[1]);
  const entries = [...state.journal.checkins].filter(c => Object.values(c.answers || {}).some(Boolean) || (c.moods || []).length).sort((a, b) => b.date.localeCompare(a.date));
  const a = k => avg(inRange.map(c => c[k]).filter(isNum));

  if (!state.journal.checkins.length) {
    return <Empty icon={NotebookPen} title="Tu historial empezará con tu primer check-in">Los patrones aparecerán a partir de lo que escribas. Nada se inventa.</Empty>;
  }

  return (
    <>
      <Section kicker="Patrones" title="Lo que muestran mis días"
        actions={<div className="tabs">{[30, 90].map(n => <button key={n} className={range === n ? 'active' : ''} onClick={() => setRange(n)}>{n} días</button>)}</div>}>
        <p className="muted small">Calculado solo a partir de tus {inRange.length} check-ins en este periodo.</p>
        <dl className="insights">
          <div><dt>Energía media</dt><dd>{a('energy')?.toFixed(1) ?? '—'}</dd></div>
          <div><dt>Paz interior media</dt><dd>{a('peace')?.toFixed(1) ?? '—'}</dd></div>
          <div><dt>Conexión espiritual media</dt><dd>{a('spirit')?.toFixed(1) ?? '—'}</dd></div>
          <div><dt>Lo que más sentiste</dt><dd>{moodList.length ? moodList.slice(0, 3).map(([m, n]) => `${MOODS.find(x => x.id === m)?.label} (${n})`).join(', ') : '—'}</dd></div>
        </dl>
        {hasScales && (
          <>
            <div className="legend">{series.map(s => <span key={s.id}><i className="sw" style={{ background: s.color }} /> {s.label}</span>)}</div>
            <LineChart labels={days.map((d, i) => (i % Math.ceil(range / 8) === 0 ? dayLabel(d, { day: 'numeric', month: 'short' }) : ''))} series={series} />
          </>
        )}
      </Section>

      <Section kicker="Historial" title="Mis días escritos">
        <ul className="entries">
          {entries.slice(0, 60).map(c => (
            <li key={c.id} className="entry">
              <div className="entry-head">
                <span className="entry-date">{dayLabel(c.date, { weekday: 'long', day: 'numeric', month: 'short' })}</span>
                {(c.moods || []).map(m => <span key={m} className="pill">{MOODS.find(x => x.id === m)?.label}</span>)}
                {[['E', c.energy], ['P', c.peace], ['S', c.spirit]].filter(([, v]) => isNum(v)).map(([k, v]) => <span key={k} className="muted small">{k} {v}</span>)}
                <span className="spacer" />
                <DeleteButton onClick={() => confirm('¿Eliminar este día del diario?') && update(s => { s.journal.checkins = s.journal.checkins.filter(x => x.id !== c.id); })} />
              </div>
              {DAILY_PROMPTS.filter(p => c.answers?.[p.id]).map(p => <p key={p.id} className="entry-text"><span className="muted small">{p.q} </span>{c.answers[p.id]}</p>)}
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
