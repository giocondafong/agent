import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MOODS, MOVEMENT } from '../data.js';
import { avg, dayKey, dayLabel, isNum, parseDay, shiftDay, useStore, weekDays } from '../store.jsx';
import { AddRow, Field, Pills, Section, Slider10 } from '../components/ui.jsx';

const NUTRITION = [
  { id: 'cared', label: 'Comí de forma que me cuida' },
  { id: 'mixed', label: 'Más o menos' },
  { id: 'rushed', label: 'Comí con prisa o poco' },
];

export default function Health() {
  const { state, update } = useStore();
  const today = dayKey();
  const [day, setDay] = useState(today);
  const log = state.health.log[day] || {};
  const check = state.journal.checkins.find(c => c.date === day);
  const set = (k, v) => update(s => { s.health.log[day] = { ...(s.health.log[day] || {}), [k]: v }; });
  const favs = state.health.favorites.length ? state.health.favorites : MOVEMENT;
  const week = weekDays(parseDay(day));
  const wk = week.map(d => ({ d, h: state.health.log[d] || {}, c: state.journal.checkins.find(x => x.date === d) }));
  const sleepAvg = avg(wk.map(x => x.h.sleep).filter(isNum));
  const moveDays = wk.filter(x => (x.h.movement || []).length).length;
  const energyAvg = avg(wk.map(x => x.c?.energy).filter(isNum));

  return (
    <>
      <Section kicker="Salud y energía" title="Cómo está mi cuerpo">
        <p className="muted small">Para conocerte, no para vigilarte. Sin calorías, sin rachas, sin castigos. Registra lo que te ayude, y deja el resto en blanco.</p>
        <div className="day-nav">
          <button className="icon-btn" onClick={() => setDay(shiftDay(day, -1))} aria-label="Día anterior"><ChevronLeft size={18} strokeWidth={1.4} /></button>
          <span className="day-title">{day === today ? 'Hoy' : dayLabel(day, { weekday: 'long' })} <small>{dayLabel(day, { day: 'numeric', month: 'long' })}</small></span>
          <button className="icon-btn" onClick={() => setDay(shiftDay(day, 1))} disabled={day >= today} aria-label="Día siguiente"><ChevronRight size={18} strokeWidth={1.4} /></button>
        </div>
        <div className="health-grid">
          <label className="money-field"><span className="kicker">Horas de sueño</span>
            <input className="text-input" type="number" min="0" max="16" step="0.5" value={log.sleep ?? ''} placeholder="—" onChange={e => set('sleep', e.target.value === '' ? null : Number(e.target.value))} />
          </label>
          <Slider10 label="Estrés" value={log.stress} onChange={v => set('stress', v)} />
          <Slider10 label="Recuperación" value={log.recovery} onChange={v => set('recovery', v)} />
          <div className="money-field"><span className="kicker">Energía y ánimo</span>
            <span>{check ? <>{isNum(check.energy) ? `Energía ${check.energy}/10` : 'Energía —'}{check.moods?.length ? ` · ${check.moods.map(m => MOODS.find(x => x.id === m)?.label).join(', ')}` : ''}</> : <span className="muted small">Desde tu check-in del diario</span>}</span>
          </div>
        </div>
        <p className="field-label">Movimiento</p>
        <Pills multiple small value={log.movement || []} onChange={v => set('movement', v)} options={favs.map(m => ({ id: m, label: m }))} label="Movimiento" />
        <div className="row-gap">
          <label className="row-gap small"><span className="muted">Minutos (opcional)</span>
            <input className="text-input short" type="number" min="0" value={log.minutes ?? ''} onChange={e => set('minutes', e.target.value === '' ? null : Number(e.target.value))} aria-label="Minutos de movimiento" />
          </label>
        </div>
        <p className="field-label">Alimentación</p>
        <Pills small value={log.nutrition} onChange={v => set('nutrition', v)} options={NUTRITION} label="Alimentación" />
        <Field label="Nota" value={log.note} onChange={v => set('note', v)} rows={1} placeholder="Cómo me sentí en mi cuerpo hoy…" />
      </Section>

      <Section kicker={`Semana del ${dayLabel(week[0], { day: 'numeric', month: 'long' })}`} title="Mi semana, sin juicio">
        <p className="muted">
          {[isNum(sleepAvg) && `Dormiste ${sleepAvg.toFixed(1)} h de media`, moveDays && `te moviste ${moveDays} ${moveDays === 1 ? 'día' : 'días'}`, isNum(energyAvg) && `tu energía media fue ${energyAvg.toFixed(1)}/10`].filter(Boolean).join(', ') || 'Todavía no hay registros esta semana.'}
          {moveDays || isNum(sleepAvg) ? '.' : ''}
        </p>
        <div className="table-wrap">
          <table className="week-grid">
            <thead><tr><th />{week.map(d => <th key={d} className={d === today ? 'today' : ''}>{dayLabel(d, { weekday: 'narrow' })}<small>{parseDay(d).getDate()}</small></th>)}</tr></thead>
            <tbody>
              <tr><td>Sueño (h)</td>{wk.map(x => <td key={x.d}>{x.h.sleep ?? '·'}</td>)}</tr>
              <tr><td>Energía</td>{wk.map(x => <td key={x.d}>{x.c?.energy ?? '·'}</td>)}</tr>
              <tr><td>Movimiento</td>{wk.map(x => <td key={x.d}><span className={`dot static ${(x.h.movement || []).length ? 'on' : ''}`} title={(x.h.movement || []).join(', ')} /></td>)}</tr>
              <tr><td>Estrés</td>{wk.map(x => <td key={x.d}>{x.h.stress ?? '·'}</td>)}</tr>
            </tbody>
          </table>
        </div>
      </Section>

      <Section kicker="Lo que me gusta" title="Mis formas de moverme">
        <ul className="values">
          {state.health.favorites.map((f, i) => <li key={f}>{f}<button onClick={() => update(s => { s.health.favorites.splice(i, 1); })} aria-label={`Quitar ${f}`}>×</button></li>)}
        </ul>
        {!state.health.favorites.length && <p className="muted small">Mientras no añadas las tuyas, se muestran opciones generales.</p>}
        <AddRow placeholder="Añade una actividad (p. ej., Pilates)" onAdd={t => update(s => { if (!s.health.favorites.includes(t)) s.health.favorites.push(t); })} />
      </Section>
    </>
  );
}
