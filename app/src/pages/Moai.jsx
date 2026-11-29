import { useState } from 'react';
import { Users } from 'lucide-react';
import { CIRCLES, MOAI_PROMPTS } from '../data.js';
import { dayKey, dayLabel, uid, useStore } from '../store.jsx';
import { AddRow, DeleteButton, Empty, Field, PageHeader, Section, Tabs } from '../components/ui.jsx';

export default function Moai() {
  const { state, update } = useStore();
  const [circle, setCircle] = useState('family');
  const [filter, setFilter] = useState('all');
  const people = state.moai.people;
  const shown = filter === 'all' ? people : people.filter(p => p.circle === filter);
  const lastOf = p => p.interactions.map(i => i.date).sort().pop();
  const sorted = [...shown].sort((a, b) => (lastOf(a) || '').localeCompare(lastOf(b) || ''));

  return (
    <div className="page">
      <PageHeader eyebrow="Relationships & Moai" title="My circle of support" intro="In Okinawa, a moai is a small group of people who support each other for life. Who belongs to yours, and how can you nurture it?" />

      <Section kicker="Reflect" title="Looking at my relationships">
        <div className="grid-2">
          {MOAI_PROMPTS.map(p => (
            <Field key={p.id} label={p.q} value={state.moai.prompts[p.id]} onChange={v => update(s => { s.moai.prompts[p.id] = v; })} rows={3} serif />
          ))}
        </div>
      </Section>

      <Section kicker="People I want to nurture" title="My moai">
        <div className="circle-summary">
          {CIRCLES.map(c => <span key={c.id}><strong>{people.filter(p => p.circle === c.id).length}</strong> {c.label}</span>)}
        </div>
        <AddRow placeholder="Name of someone who matters to me" label="Add person" onAdd={name => update(s => { s.moai.people.push({ id: uid(), name, circle, note: '', interactions: [] }); })}>
          <select className="mini-select" value={circle} onChange={e => setCircle(e.target.value)} aria-label="Circle">
            {CIRCLES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </AddRow>
        {people.length === 0 ? (
          <Empty icon={Users} title="Your moai starts with one name">Add someone you want to stay close to. The people you haven’t connected with in a while will appear first.</Empty>
        ) : (
          <>
            <Tabs value={filter} onChange={setFilter} options={[{ id: 'all', label: 'Everyone' }, ...CIRCLES]} />
            <div className="people">
              {sorted.map(p => <Person key={p.id} person={p} />)}
              {sorted.length === 0 && <p className="empty-line">No one in this circle yet.</p>}
            </div>
          </>
        )}
      </Section>
    </div>
  );
}

function Person({ person: p }) {
  const { update } = useStore();
  const [open, setOpen] = useState(false);
  const set = fn => update(s => fn(s.moai.people.find(x => x.id === p.id)));
  const logs = [...p.interactions].sort((a, b) => b.date.localeCompare(a.date));
  const last = logs[0]?.date;
  const days = last ? Math.floor((new Date() - new Date(last + 'T00:00:00')) / 86400000) : null;

  return (
    <article className="person">
      <div className="person-head">
        <span className="avatar" aria-hidden="true">{p.name.trim().charAt(0).toUpperCase()}</span>
        <div className="person-id">
          <input className="inline-input person-name" value={p.name} onChange={e => set(x => { x.name = e.target.value; })} aria-label="Name" />
          <select className="mini-select bare" value={p.circle} onChange={e => set(x => { x.circle = e.target.value; })} aria-label="Circle">
            {CIRCLES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </div>
        <span className="last-done">{days === null ? 'No moments logged' : days === 0 ? 'Connected today' : `Last connected ${days} ${days === 1 ? 'day' : 'days'} ago`}</span>
        <DeleteButton onClick={() => confirm(`Remove ${p.name} from your list?`) && update(s => { s.moai.people = s.moai.people.filter(x => x.id !== p.id); })} />
      </div>
      <Field value={p.note} onChange={v => set(x => { x.note = v; })} placeholder="What this relationship means to me, and how I want to nurture it…" rows={1} />
      <AddRow placeholder="Log a meaningful moment (a call, a walk, a kind word…)" label="Log" onAdd={text => set(x => { x.interactions.push({ id: uid(), date: dayKey(), text }); })} />
      {logs.length > 0 && (
        <>
          <ul className="log">
            {(open ? logs : logs.slice(0, 2)).map(i => (
              <li key={i.id}>
                <input type="date" className="date-input" value={i.date} max={dayKey()} onChange={e => e.target.value && set(x => { x.interactions.find(y => y.id === i.id).date = e.target.value; })} aria-label="Date" />
                <input className="inline-input" value={i.text} onChange={e => set(x => { x.interactions.find(y => y.id === i.id).text = e.target.value; })} aria-label="Moment" />
                <DeleteButton onClick={() => set(x => { x.interactions = x.interactions.filter(y => y.id !== i.id); })} />
              </li>
            ))}
          </ul>
          {logs.length > 2 && <button className="text-btn" onClick={() => setOpen(!open)}>{open ? 'Show less' : `Show all ${logs.length} moments`}</button>}
        </>
      )}
    </article>
  );
}
