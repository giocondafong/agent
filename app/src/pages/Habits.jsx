import { useState } from 'react';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { HABITS } from '../data.js';
import { dayKey, dayLabel, parseDay, useStore, weekDays } from '../store.jsx';
import { PageHeader, Section } from '../components/ui.jsx';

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
      <PageHeader eyebrow="My Ikigai Habits" title="Ten quiet practices" intro="Inspired by the ten rules of Ikigai. These are invitations, not obligations. Some days you’ll return to many, some days to one. Both are enough." />

      <div className="day-nav">
        <button className="icon-btn" onClick={() => shift(-1)} aria-label="Previous day"><ChevronLeft size={18} strokeWidth={1.4} /></button>
        <span className="day-title">{day === today ? 'Today' : dayLabel(day, { weekday: 'long' })} <small>{dayLabel(day, { month: 'long', day: 'numeric' })}</small></span>
        <button className="icon-btn" onClick={() => shift(1)} disabled={day >= today} aria-label="Next day"><ChevronRight size={18} strokeWidth={1.4} /></button>
        {day !== today && <button className="text-btn" onClick={() => setDay(today)}>Back to today</button>}
      </div>

      <ol className="habits">
        {HABITS.map((h, i) => {
          const on = done.includes(h.id);
          const note = state.habits.notes[h.id] || '';
          return (
            <li key={h.id} className={on ? 'on' : ''}>
              <button className={`check big ${on ? 'on' : ''}`} onClick={() => toggle(day, h.id)} aria-pressed={on} aria-label={`${h.title}${on ? ' — practiced' : ''}`}>
                {on && <Check size={14} strokeWidth={2} />}
              </button>
              <div className="habit-body">
                <span className="habit-num">{String(i + 1).padStart(2, '0')}</span>
                <h3>{h.title}</h3>
                <p>{h.practice}</p>
                {openNote === h.id ? (
                  <textarea className="serif-input habit-note" autoFocus rows={2} value={note} placeholder="How does this practice look in my life?"
                    onChange={e => update(s => { s.habits.notes[h.id] = e.target.value; })} onBlur={() => setOpenNote(null)} aria-label={`Personal note for ${h.title}`} />
                ) : (
                  <button className="note-btn" onClick={() => setOpenNote(h.id)}>{note ? <em>{note}</em> : '+ Add a personal note'}</button>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      <Section kicker={`Week of ${dayLabel(week[0], { month: 'long', day: 'numeric' })}`} title="This week, gently">
        <p className="muted">{weekCount ? `You returned to ${touched} of the ten practices this week.` : 'Nothing marked this week yet — and that is perfectly fine.'}</p>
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
                        <button className={`dot ${on ? 'on' : ''}`} disabled={future} onClick={() => toggle(d, h.id)} aria-label={`${h.title} on ${dayLabel(d)}${on ? ' — practiced' : ''}`} />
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
