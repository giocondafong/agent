import { useEffect, useState } from 'react';
import { ArrowRight, Feather } from 'lucide-react';
import { MOODS, REFLECTIONS, SEASONS, HABITS } from '../data.js';
import { currentScores, dayKey, dayLabel, lifeScore, monthKey, monthLabel, uid, useStore, weekDays, wheelInsights } from '../store.jsx';
import { LifeWheel } from '../components/charts.jsx';
import { DeleteButton, Section } from '../components/ui.jsx';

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
  const todays = state.checkins.find(c => c.date === today);
  const enjoy = Object.entries(state.reflections).sort(([a], [b]) => b.localeCompare(a)).find(([, r]) => typeof r.enjoy === 'number');
  const week = weekDays();
  const practiced = week.reduce((n, d) => n + (state.habits.log[d]?.length || 0), 0);

  return (
    <div className="page dashboard">
      <header className="hero">
        <p className="eyebrow">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>
        <h1 className="display hero-title">Your life is not a race.<br /><em>It’s a life to be lived.</em></h1>
        <p className="lede">Build a life that feels as good as it looks.</p>
      </header>

      <div className="dash-strip">
        <div className="strip-item">
          <span className="kicker">Season of life</span>
          <input
            className="season-input"
            list="seasons"
            value={state.profile.season}
            onChange={e => update(s => { s.profile.season = e.target.value; })}
            aria-label="Current season of life"
          />
          <datalist id="seasons">{SEASONS.map(s => <option key={s} value={s} />)}</datalist>
        </div>
        <div className="strip-item wide">
          <span className="kicker">Today’s reflection</span>
          <p className="reflection"><Feather size={14} strokeWidth={1.3} /> {reflection}</p>
        </div>
      </div>

      <div className="dash-grid">
        <Section className="wheel-glance" kicker="Wheel of Life" title="Where my life is today">
          <div className="glance">
            <button className="glance-wheel" onClick={() => go('wheel')} aria-label="Open Wheel of Life">
              <LifeWheel scores={scores} size={300} />
            </button>
            <div className="glance-side">
              <div className="score-block">
                <span className="score-num">{score ? score.toFixed(1) : '—'}</span>
                <span className="score-label">Life Score<br /><small>average of the areas I’ve evaluated</small></span>
              </div>
              {ins && (
                <dl className="insights compact">
                  <div><dt>Flourishing</dt><dd>{ins.strongest.name}</dd></div>
                  <div><dt>Asking for gentle care</dt><dd>{ins.attention.name}</dd></div>
                  {ins.unrated.length > 0 && <div><dt>Not yet explored</dt><dd>{ins.unrated.map(d => d.name).join(', ')}</dd></div>}
                </dl>
              )}
              <button className="link" onClick={() => go('wheel')}>Open my wheel <ArrowRight size={14} /></button>
            </div>
          </div>
        </Section>

        <div className="dash-col">
          <Section kicker={monthLabel(month)} title="My focus this month" className="focus">
            <textarea
              className="focus-input serif-input"
              rows={2}
              value={state.profile.focus[month] || ''}
              placeholder="One intention for this month…"
              onChange={e => update(s => { s.profile.focus[month] = e.target.value; })}
              aria-label="Main focus for this month"
            />
            {state.profile.needMost && <p className="muted small">What I need most right now: <em>{state.profile.needMost}</em></p>}
          </Section>

          <Section kicker="The metric that matters" title="Am I building a life I genuinely enjoy living?" className="enjoy">
            {enjoy ? (
              <p className="enjoy-score"><span>{enjoy[1].enjoy}</span>/10 <small>in {monthLabel(enjoy[0], { month: 'long' })}</small></p>
            ) : (
              <p className="muted">Answer this gently at the end of each month in your reflection.</p>
            )}
            <button className="link" onClick={() => go('reflection')}>Monthly reflection <ArrowRight size={14} /></button>
          </Section>

          <Section kicker="This week" title="Ikigai practices" className="enjoy">
            <p className="muted">{practiced ? `You returned to your practices ${practiced} ${practiced === 1 ? 'time' : 'times'} this week.` : 'A fresh week. Begin with whichever practice calls to you.'}</p>
            <div className="mini-week">
              {week.map(d => {
                const n = state.habits.log[d]?.length || 0;
                return <span key={d} title={`${dayLabel(d)}: ${n} of ${HABITS.length}`} style={{ '--fill': n / HABITS.length }} className={d === today ? 'today' : ''}>{dayLabel(d, { weekday: 'narrow' })}</span>;
              })}
            </div>
            <button className="link" onClick={() => go('habits')}>Today’s practices <ArrowRight size={14} /></button>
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
    <Section kicker="Daily check-in" title="How are you feeling today?" className="checkin">
      <div className="mood-row" role="radiogroup" aria-label="Mood">
        {MOODS.map(m => (
          <button key={m.id} role="radio" aria-checked={mood === m.id} className={`mood ${m.tone} ${mood === m.id ? 'on' : ''}`} onClick={() => setMood(mood === m.id ? null : m.id)}>
            {m.label}
          </button>
        ))}
      </div>
      <textarea className="serif-input checkin-note" rows={3} value={note} onChange={e => setNote(e.target.value)} placeholder="What is on my mind today?" aria-label="What is on my mind today?" />
      <div className="row-end">
        {done && <span className="saved-note">Saved for {dayLabel(dayKey(), { month: 'long', day: 'numeric' })}</span>}
        <button className="btn primary" onClick={save} disabled={!mood && !note.trim()}>{existing ? 'Update today’s check-in' : 'Save check-in'}</button>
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
    <Section kicker="Recent days" title="My check-ins">
      <ul className="entries">
        {list.map(c => (
          <li key={c.id} className="entry">
            <div className="entry-head">
              <span className="entry-date">{dayLabel(c.date, { weekday: 'long', month: 'short', day: 'numeric' })}</span>
              {c.mood && <span className="pill">{moodLabel(c.mood)}</span>}
              <span className="spacer" />
              <button className="text-btn" onClick={() => setEditing(editing === c.id ? null : c.id)}>{editing === c.id ? 'Done' : 'Edit'}</button>
              <DeleteButton onClick={() => confirm('Delete this check-in?') && update(s => { s.checkins = s.checkins.filter(x => x.id !== c.id); })} />
            </div>
            {editing === c.id ? (
              <>
                <div className="mood-row small">
                  {MOODS.map(m => (
                    <button key={m.id} className={`mood ${m.tone} ${c.mood === m.id ? 'on' : ''}`} onClick={() => update(s => { s.checkins.find(x => x.id === c.id).mood = m.id; })}>{m.label}</button>
                  ))}
                </div>
                <textarea className="serif-input" rows={3} value={c.note} onChange={e => update(s => { s.checkins.find(x => x.id === c.id).note = e.target.value; })} aria-label="Edit note" />
              </>
            ) : c.note && <p className="entry-text">{c.note}</p>}
          </li>
        ))}
      </ul>
    </Section>
  );
}
