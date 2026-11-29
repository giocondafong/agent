import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { dayKey, dayLabel, parseDay, shiftDay, uid, useStore, weekDays } from '../store.jsx';
import { AddRow, AutoText, DeleteButton, Field, Section, Tag, textKind } from '../components/ui.jsx';

/** The ten Ikigai principles as editable practices, looked at week by week. No streaks, no guilt. */
export default function Habits() {
  const { state, update } = useStore();
  const today = dayKey();
  const [anchor, setAnchor] = useState(today);
  const week = weekDays(parseDay(anchor));
  const wk = week[0];
  const list = state.habits.list;

  const toggle = (d, id) => update(s => {
    const l = s.habits.log[d] || [];
    s.habits.log[d] = l.includes(id) ? l.filter(x => x !== id) : [...l, id];
    if (!s.habits.log[d].length) delete s.habits.log[d];
  });
  const setH = (id, patch) => update(s => { Object.assign(s.habits.list.find(h => h.id === id), patch); });
  const lived = list.filter(h => week.some(d => state.habits.log[d]?.includes(h.id))).length;

  return (
    <>
      <div className="day-nav">
        <button className="icon-btn" onClick={() => setAnchor(shiftDay(wk, -7))} aria-label="Semana anterior"><ChevronLeft size={18} strokeWidth={1.4} /></button>
        <span className="day-title">Semana del {dayLabel(wk, { day: 'numeric', month: 'long' })}</span>
        <button className="icon-btn" onClick={() => setAnchor(shiftDay(wk, 7))} disabled={shiftDay(wk, 7) > today} aria-label="Semana siguiente"><ChevronRight size={18} strokeWidth={1.4} /></button>
        {!week.includes(today) && <button className="text-btn" onClick={() => setAnchor(today)}>Volver a esta semana</button>}
      </div>
      <p className="muted">{lived ? `Esta semana viviste ${lived} de ${list.length} prácticas, aunque sea una vez.` : 'Todavía no hay nada marcado esta semana, y está perfectamente bien.'} Las semanas imperfectas también cuentan.</p>

      <ol className="habits">
        {list.map((h, i) => {
          const times = week.filter(d => state.habits.log[d]?.includes(h.id)).length;
          return (
            <li key={h.id} className={times ? 'on' : ''}>
              <div className="habit-body">
                <span className="habit-num">{String(i + 1).padStart(2, '0')}{times ? ` · ${times} ${times === 1 ? 'vez' : 'veces'} esta semana` : ''}</span>
                <AutoText className="habit-title" value={h.title} onChange={v => setH(h.id, { title: v })} aria-label="Principio" />
                <AutoText className="habit-practice" value={h.practice} placeholder="Cómo lo vivo en la práctica…" onChange={v => setH(h.id, { practice: v })} aria-label="Práctica" />
                <div className="habit-dots">
                  {week.map(d => {
                    const on = state.habits.log[d]?.includes(h.id);
                    return (
                      <button key={d} className={`dot labeled ${on ? 'on' : ''} ${d === today ? 'today' : ''}`} disabled={d > today} onClick={() => toggle(d, h.id)}
                        aria-label={`${h.title}, ${dayLabel(d)}${on ? ' (vivido)' : ''}`} title={dayLabel(d)}>{dayLabel(d, { weekday: 'narrow' })}</button>
                    );
                  })}
                </div>
                <div className="habit-note-row">
                  <Tag kind={textKind(h.note)} onAccept={() => setH(h.id, { note: (h.note || '').replace(/^(Sugerencia|Pregunta):\s*/, '') })} />
                  <AutoText className="habit-note" value={h.note} placeholder="+ Una nota personal: cómo se ve en mi vida" onChange={v => setH(h.id, { note: v })} aria-label="Nota personal" />
                </div>
              </div>
              <DeleteButton onClick={() => confirm(`¿Quitar «${h.title}» de tus prácticas?`) && update(s => { s.habits.list = s.habits.list.filter(x => x.id !== h.id); })} />
            </li>
          );
        })}
      </ol>
      <AddRow placeholder="Añade una práctica propia" onAdd={title => update(s => { s.habits.list.push({ id: uid(), title, practice: '', note: '' }); })} />

      <Section kicker="Nota de la semana" title="¿Cómo viví estos principios?">
        <Field value={state.habits.weekNotes[wk]} onChange={v => update(s => { s.habits.weekNotes[wk] = v; })} rows={2} serif placeholder="Sin evaluar, solo observar…" />
      </Section>
    </>
  );
}
