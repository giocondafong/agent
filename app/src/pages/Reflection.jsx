import { useState } from 'react';
import { MOODS, REFLECTION_QUESTIONS, HABITS, DIMENSIONS } from '../data.js';
import { evaluationMonths, lifeScore, monthKey, monthLabel, shiftMonth, useStore } from '../store.jsx';
import { Field, PageHeader, Scale, Section } from '../components/ui.jsx';

export default function Reflection() {
  const { state, update } = useStore();
  const [month, setMonth] = useState(monthKey());
  const r = state.reflections[month] || { answers: {} };
  const set = (fn) => update(s => { const x = s.reflections[month] || (s.reflections[month] = { answers: {} }); fn(x); });
  const saved = Object.keys(state.reflections).filter(k => k !== month).sort().reverse();

  return (
    <div className="page">
      <PageHeader eyebrow="Monthly Reflection" title={monthLabel(month)} intro="Pause, look back with kindness, and choose what to carry forward.">
        <div className="row-gap">
          <button className="text-btn" onClick={() => setMonth(shiftMonth(month, -1))}>← Previous month</button>
          {month !== monthKey() && <button className="text-btn" onClick={() => setMonth(shiftMonth(month, 1))}>Next month →</button>}
        </div>
      </PageHeader>

      <Summary month={month} />

      <Section kicker="The metric that matters" title="Am I building a life I genuinely enjoy living?">
        <Scale value={r.enjoy} onChange={v => set(x => { x.enjoy = v; })} label="How much I am enjoying my life" />
      </Section>

      <div className="grid-2">
        <Section title="How was my inner peace?" className="compact-section">
          <Scale value={r.peace} onChange={v => set(x => { x.peace = v; })} label="Inner peace" />
        </Section>
        <Section title="How connected did I feel spiritually?" className="compact-section">
          <Scale value={r.spirit} onChange={v => set(x => { x.spirit = v; })} label="Spiritual connection" />
        </Section>
      </div>

      <Section kicker="Looking back" title="Questions for this month">
        <div className="grid-2">
          {REFLECTION_QUESTIONS.map(q => (
            <Field key={q.id} label={q.q} value={r.answers[q.id]} onChange={v => set(x => { x.answers[q.id] = v; })} rows={3} serif />
          ))}
        </div>
      </Section>

      {saved.length > 0 && (
        <Section kicker="Archive" title="Earlier reflections">
          <div className="archive">
            {saved.map(k => <button key={k} className="chip-btn" onClick={() => { setMonth(k); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>{monthLabel(k)}</button>)}
          </div>
        </Section>
      )}
    </div>
  );
}

/** Builds a gentle written summary from everything saved during the month. */
function Summary({ month }) {
  const { state } = useStore();
  const inMonth = k => k.startsWith(month);
  const r = state.reflections[month];
  const lines = [];

  const checkins = state.checkins.filter(c => inMonth(c.date));
  if (checkins.length) {
    const counts = {};
    checkins.forEach(c => { if (c.mood) counts[c.mood] = (counts[c.mood] || 0) + 1; });
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([id, n]) => `${MOODS.find(m => m.id === id).label.toLowerCase()} (${n})`);
    lines.push(`You checked in on ${checkins.length} ${checkins.length === 1 ? 'day' : 'days'}${top.length ? `; you most often felt ${top.join(' and ')}` : ''}.`);
  }

  const habitDays = Object.entries(state.habits.log).filter(([d, l]) => inMonth(d) && l.length);
  if (habitDays.length) {
    const freq = {};
    habitDays.forEach(([, l]) => l.forEach(id => { freq[id] = (freq[id] || 0) + 1; }));
    const fav = Object.entries(freq).sort((a, b) => b[1] - a[1])[0];
    lines.push(`You returned to your Ikigai practices on ${habitDays.length} ${habitDays.length === 1 ? 'day' : 'days'} — most often “${HABITS.find(h => h.id === fav[0]).title.toLowerCase()}”.`);
  }

  const gratDays = Object.entries(state.spirit.gratitude).filter(([d, l]) => inMonth(d) && l.some(Boolean)).length;
  const journal = state.spirit.entries.filter(e => inMonth(e.date)).length;
  if (gratDays || journal) {
    lines.push([gratDays && `You practiced gratitude on ${gratDays} ${gratDays === 1 ? 'day' : 'days'}`, journal && `wrote ${journal} journal ${journal === 1 ? 'entry' : 'entries'}`].filter(Boolean).join(' and ') + '.');
  }

  const moments = state.moai.people.flatMap(p => p.interactions.filter(i => inMonth(i.date)).map(() => p.name));
  if (moments.length) lines.push(`You logged ${moments.length} meaningful ${moments.length === 1 ? 'moment' : 'moments'} with ${[...new Set(moments)].length} ${[...new Set(moments)].length === 1 ? 'person' : 'people'} in your moai.`);

  const months = evaluationMonths(state);
  if (months.includes(month)) {
    const cur = state.wheel.evaluations[month].scores;
    const prevKey = months[months.indexOf(month) - 1];
    const ls = lifeScore(cur);
    if (prevKey) {
      const prev = state.wheel.evaluations[prevKey].scores;
      const d = ls - lifeScore(prev);
      const moved = DIMENSIONS.filter(x => typeof cur[x.id] === 'number' && typeof prev[x.id] === 'number' && cur[x.id] > prev[x.id]).map(x => x.name);
      lines.push(`Your Life Score is ${ls.toFixed(1)} (${d >= 0 ? '+' : ''}${d.toFixed(1)} since ${monthLabel(prevKey, { month: 'long' })})${moved.length ? `, with growth in ${moved.slice(0, 3).join(', ')}` : ''}.`);
    } else if (ls) lines.push(`Your Life Score this month is ${ls.toFixed(1)}.`);
  }

  const fin = state.finances.months[month];
  if (fin?.income) lines.push(`You kept ${Math.round(((fin.income - fin.expenses) / fin.income) * 100)}% of your income for your future.`);

  if (r) {
    if (r.answers?.proud) lines.push(`You are proud of: “${r.answers.proud.trim()}”`);
    if (r.answers?.meaningful) lines.push(`Your most meaningful moment: “${r.answers.meaningful.trim()}”`);
    if (r.answers?.more) lines.push(`Next month you want more of: “${r.answers.more.trim()}”`);
    const scores = [r.enjoy && `enjoying life ${r.enjoy}/10`, r.peace && `inner peace ${r.peace}/10`, r.spirit && `spiritual connection ${r.spirit}/10`].filter(Boolean);
    if (scores.length) lines.push(`You rated ${scores.join(', ')}.`);
  }

  return (
    <Section kicker="Auto-generated from what you saved" title="My month at a glance" className="summary-card">
      {lines.length ? <ul className="summary-lines">{lines.map((l, i) => <li key={i}>{l}</li>)}</ul>
        : <p className="muted">As you check in, journal, practice and reflect during {monthLabel(month, { month: 'long' })}, a summary of your month will gather here.</p>}
    </Section>
  );
}
