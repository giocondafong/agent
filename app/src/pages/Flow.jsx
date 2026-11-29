import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { FLOW_CATS, FLOW_QUESTIONS } from '../data.js';
import { dayKey, dayLabel, uid, useStore } from '../store.jsx';
import { AddRow, CheckList, DeleteButton, Empty, Field, PageHeader, Section, Tabs } from '../components/ui.jsx';

export default function Flow() {
  const { state, update } = useStore();
  const f = state.flow;
  const [cat, setCat] = useState(FLOW_CATS[0]);
  const [filter, setFilter] = useState('all');
  const shown = filter === 'all' ? f.activities : f.activities.filter(a => a.cat === filter);
  const daysSince = k => Math.floor((new Date() - new Date(k + 'T00:00:00')) / 86400000);

  return (
    <div className="page">
      <PageHeader eyebrow="My Flow & Joy" title="Where time disappears" intro="Flow is the state of being fully absorbed in what you are doing. Noticing where it happens is one of the clearest paths toward your Ikigai." />

      <Section kicker="Five questions" title="Listening to my aliveness">
        <div className="grid-2">
          {FLOW_QUESTIONS.map(q => (
            <Field key={q.id} label={q.q} value={f.answers[q.id]} onChange={v => update(s => { s.flow.answers[q.id] = v; })} rows={3} serif />
          ))}
        </div>
      </Section>

      <Section kicker="My flow activities" title="Activities that bring me into flow">
        <AddRow placeholder="An activity that absorbs me…" onAdd={text => update(s => { s.flow.activities.push({ id: uid(), text, cat, last: '' }); })}>
          <select className="mini-select" value={cat} onChange={e => setCat(e.target.value)} aria-label="Category">
            {FLOW_CATS.map(c => <option key={c}>{c}</option>)}
          </select>
        </AddRow>
        <Tabs value={filter} onChange={setFilter} options={[{ id: 'all', label: `All · ${f.activities.length}` }, ...FLOW_CATS.filter(c => f.activities.some(a => a.cat === c)).map(c => ({ id: c, label: c }))]} />
        {f.activities.length === 0 ? (
          <Empty icon={Sparkles} title="No activities yet">Think of the last time you forgot to check the clock. What were you doing?</Empty>
        ) : (
          <ul className="activity-list">
            {shown.map(a => (
              <li key={a.id}>
                <span className="pill">{a.cat}</span>
                <input className="inline-input" value={a.text} onChange={e => update(s => { s.flow.activities.find(x => x.id === a.id).text = e.target.value; })} aria-label="Edit activity" />
                <span className="last-done">
                  {a.last ? <>{daysSince(a.last) === 0 ? 'today' : `${daysSince(a.last)} days ago`}</> : <span className="muted">not logged</span>}
                </span>
                <button className="text-btn" onClick={() => update(s => { s.flow.activities.find(x => x.id === a.id).last = dayKey(); })} title={a.last ? `Last: ${dayLabel(a.last)}` : ''}>I did this today</button>
                <DeleteButton onClick={() => update(s => { s.flow.activities = s.flow.activities.filter(x => x.id !== a.id); })} />
              </li>
            ))}
          </ul>
        )}
      </Section>

      <div className="grid-2">
        <Section kicker="Small delights" title="My Joy List">
          <CheckList items={f.joy} onChange={v => update(s => { s.flow.joy = v; })} placeholder="Something small that makes me happy…" empty="Morning light, a good book, a long call with a friend…" checkable={false} />
        </Section>
        <Section kicker="Experiences" title="Things I want to experience in 2027">
          <CheckList items={f.experiences} onChange={v => update(s => { s.flow.experiences = v; })} placeholder="Something I want to live this year…" empty="A place, a feeling, a first time…" />
        </Section>
      </div>
    </div>
  );
}
