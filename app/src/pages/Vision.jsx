import { useState } from 'react';
import { PenLine, X } from 'lucide-react';
import { DEFAULT_MANIFESTO, VISION_FIELDS } from '../data.js';
import { useStore } from '../store.jsx';
import { AddRow, Field, PageHeader, Section } from '../components/ui.jsx';

export default function Vision() {
  const { state, update } = useStore();
  const v = state.vision;
  const [editing, setEditing] = useState(false);

  return (
    <div className="page">
      <PageHeader eyebrow="My Purpose & Life Vision" title="The life I want to build" intro="Not a plan to execute, but a direction to return to. Write in your own words; you can change them whenever you grow." />

      <Section kicker="My manifesto" title="" className="manifesto-wrap"
        actions={
          <div className="row-gap">
            {editing && v.manifesto !== DEFAULT_MANIFESTO && (
              <button className="text-btn" onClick={() => confirm('Restore the original manifesto text?') && update(s => { s.vision.manifesto = DEFAULT_MANIFESTO; })}>Restore original</button>
            )}
            <button className="btn ghost" onClick={() => setEditing(!editing)}><PenLine size={14} strokeWidth={1.4} /> {editing ? 'Done' : 'Edit'}</button>
          </div>
        }>
        {editing ? (
          <Field value={v.manifesto} onChange={t => update(s => { s.vision.manifesto = t; })} serif rows={8} />
        ) : (
          <blockquote className="manifesto">
            {v.manifesto.trim() ? v.manifesto.split('\n').filter(Boolean).map((line, i) => <p key={i}>{line}</p>) : <p className="muted">Your manifesto is empty. Tap Edit to write it.</p>}
          </blockquote>
        )}
      </Section>

      <Section kicker="My core values" title="What I stand on">
        <ul className="values">
          {v.values.map((val, i) => (
            <li key={val + i}>
              {val}
              <button onClick={() => update(s => { s.vision.values.splice(i, 1); })} aria-label={`Remove ${val}`}><X size={12} /></button>
            </li>
          ))}
        </ul>
        <AddRow placeholder="Add a value (e.g. Honesty)" onAdd={t => update(s => { if (!s.vision.values.includes(t)) s.vision.values.push(t); })} />
      </Section>

      <Section kicker="My vision" title="In my own words">
        <div className="grid-2 vision-grid">
          {VISION_FIELDS.map(f => (
            <Field key={f.id} label={f.label} value={v.fields[f.id]} onChange={t => update(s => { s.vision.fields[f.id] = t; })} rows={3} serif />
          ))}
          <Field label="What I need most for a fulfilling life" value={state.profile.needMost} onChange={t => update(s => { s.profile.needMost = t; })} rows={2} serif />
        </div>
      </Section>
    </div>
  );
}
