import { useState } from 'react';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { HABITS } from '../data.js';
import { dayKey, dayLabel, parseDay, useStore, weekDays } from '../store.jsx';
import { PageHeader, Section, Tag, textKind } from '../components/ui.jsx';

export default function Habits() {
  const { state, update } = useStore();
  const today = dayKey();
  const [day, setDay] = useState(today);
  const [openNote, setOpenNote] = useState(null);
  const done = state.habits.log[day] || [];
  const week = weekDays(parseDay(day));

  const shift = n => { const d = parseDay(day); d.setDate(d.getDate() + n); const k = dayKey(d); if (k <= today) setDay(k); };
  const toggle = (d, id) => update(s => {
    const list = s.habits.log[d] || [];
    s.habits.log[d] = list.includes(id) ? list.filter(x => x !== id) : [...list, id];
    if (!s.habits.log[d].length) delete s.habits.log[d];
  });

  const weekCount = week.reduce((n, d) => n + (state.habits.log[d]?.length || 0), 0);
  const touched = HABITS.filter(h => week.some(d => state.habits.log[d]?.includes(h.id))).length;

  return (
    <div className="page">
      <PageHeader eyebrow="Mis hábitos ikigai" title="Diez prácticas tranquilas" intro="Inspiradas en las diez reglas del ikigai. Son invitaciones, no obligaciones. Algunos días volverás a muchas y otros a una sola. Ambas cosas están bien." />

      <div className="day-nav">
        <button className="icon-btn" onClick={() => shift(-1)} aria-label="Día anterior"><ChevronLeft size={18} strokeWidth={1.4} /></button>
        <span className="day-title">{day === today ? 'Hoy' : dayLabel(day, { weekday: 'long' })} <small>{dayLabel(day, { day: 'numeric', month: 'long' })}</small></span>
        <button className="icon-btn" onClick={() => shift(1)} disabled={day >= today} aria-label="Día siguiente"><ChevronRight size={18} strokeWidth={1.4} /></button>
        {day !== today && <button className="text-btn" onClick={() => setDay(today)}>Volver a hoy</button>}
      </div>

      <ol className="habits">
        {HABITS.map((h, i) => {
          const on = done.includes(h.id);
          const note = state.habits.notes[h.id] || '';
          return (
            <li key={h.id} className={on ? 'on' : ''}>
              <button className={`check big ${on ? 'on' : ''}`} onClick={() => toggle(day, h.id)} aria-pressed={on} aria-label={`${h.title}${on ? ' (hecho)' : ''}`}>
                {on && <Check size={14} strokeWidth={2} />}
              </button>
              <div className="habit-body">
                <span className="habit-num">{String(i + 1).padStart(2, '0')}</span>
                <h3>{h.title}</h3>
                <p>{h.practice}</p>
                {openNote === h.id ? (
                  <textarea className="serif-input habit-note" autoFocus rows={2} value={note} placeholder="¿Cómo se ve esta práctica en mi vida?"
                    onChange={e => update(s => { s.habits.notes[h.id] = e.target.value; })} onBlur={() => setOpenNote(null)} aria-label={`Nota personal sobre ${h.title}`} />
                ) : (
                  <button className="note-btn" onClick={() => setOpenNote(h.id)}>{note ? <><Tag kind={textKind(note)} /> <em>{note.replace(/^(Sugerencia|Pregunta):\s*/, '')}</em></> : '+ Añadir una nota personal'}</button>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      <Section kicker={`Semana del ${dayLabel(week[0], { day: 'numeric', month: 'long' })}`} title="Esta semana, con calma">
        <p className="muted">{weekCount ? `Esta semana volviste a ${touched} de las diez prácticas.` : 'Todavía no hay nada marcado esta semana, y está perfectamente bien.'}</p>
        <div className="table-wrap">
          <table className="week-grid">
            <thead><tr><th />{week.map(d => <th key={d} className={d === today ? 'today' : ''}>{dayLabel(d, { weekday: 'narrow' })}<small>{parseDay(d).getDate()}</small></th>)}</tr></thead>
            <tbody>
              {HABITS.map(h => (
                <tr key={h.id}>
                  <td>{h.title}</td>
                  {week.map(d => {
                    const on = state.habits.log[d]?.includes(h.id);
                    const future = d > today;
                    return (
                      <td key={d}>
                        <button className={`dot ${on ? 'on' : ''}`} disabled={future} onClick={() => toggle(d, h.id)} aria-label={`${h.title}, ${dayLabel(d)}${on ? ' (hecho)' : ''}`} />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </div>
  );
}
