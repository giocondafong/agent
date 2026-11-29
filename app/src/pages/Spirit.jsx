import { useState } from 'react';
import { Moon } from 'lucide-react';
import { SPIRIT_PROMPTS } from '../data.js';
import { dayKey, dayLabel, uid, useStore } from '../store.jsx';
import { DeleteButton, Empty, Field, PageHeader, Section, Tabs } from '../components/ui.jsx';

const TYPES = [
  { id: 'prayer', label: 'Prayer' },
  { id: 'meditation', label: 'Meditation' },
  { id: 'reflection', label: 'Spiritual reflection' },
];

export default function Spirit() {
  const { state, update } = useStore();
  const sp = state.spirit;
  const today = dayKey();
  const grat = sp.gratitude[today] || ['', '', ''];
  const past = Object.entries(sp.gratitude).filter(([d, l]) => d !== today && l.some(Boolean)).sort(([a], [b]) => b.localeCompare(a)).slice(0, 10);

  return (
    <div className="page spirit">
      <PageHeader eyebrow="Spirituality & Inner Peace" title="A quiet room of my own" intro="A private space for whatever connects you to something larger than yourself — prayer, meditation, silence, nature, or simply wonder. Everything here stays in this browser." />

      <Section kicker={dayLabel(today, { weekday: 'long', month: 'long', day: 'numeric' })} title="Three things I’m grateful for">
        <ol className="gratitude">
          {[0, 1, 2].map(i => (
            <li key={i}>
              <input className="serif-input line-input" value={grat[i] || ''} placeholder={['Something small…', 'Someone…', 'Something about myself…'][i]}
                onChange={e => update(s => { const l = s.spirit.gratitude[today] || ['', '', '']; l[i] = e.target.value; s.spirit.gratitude[today] = l; })} aria-label={`Gratitude ${i + 1}`} />
            </li>
          ))}
        </ol>
        {past.length > 0 && (
          <details className="past">
            <summary>Earlier gratitude · {past.length} {past.length === 1 ? 'day' : 'days'}</summary>
            <ul className="entries">
              {past.map(([d, l]) => (
                <li key={d} className="entry">
                  <span className="entry-date">{dayLabel(d)}</span>
                  <p className="entry-text">{l.filter(Boolean).join(' · ')}</p>
                </li>
              ))}
            </ul>
          </details>
        )}
      </Section>

      <Journal />

      <Section kicker="Gentle prompts" title="Questions to sit with">
        <div className="grid-3">
          {SPIRIT_PROMPTS.map(p => (
            <Field key={p.id} label={p.q} value={sp.prompts[p.id]} onChange={v => update(s => { s.spirit.prompts[p.id] = v; })} rows={4} serif />
          ))}
        </div>
      </Section>

      <Quotes />
    </div>
  );
}

function Journal() {
  const { state, update } = useStore();
  const [type, setType] = useState('prayer');
  const [text, setText] = useState('');
  const [filter, setFilter] = useState('all');
  const entries = [...state.spirit.entries].sort((a, b) => b.date.localeCompare(a.date) || b.created.localeCompare(a.created));
  const shown = filter === 'all' ? entries : entries.filter(e => e.type === filter);

  const add = () => {
    if (!text.trim()) return;
    update(s => { s.spirit.entries.push({ id: uid(), type, date: dayKey(), created: new Date().toISOString(), text: text.trim() }); });
    setText('');
  };

  return (
    <Section kicker="Journal" title="Prayer, meditation & reflection">
      <div className="composer">
        <Tabs value={type} onChange={setType} options={TYPES} />
        <textarea className="serif-input" rows={4} value={text} onChange={e => setText(e.target.value)} placeholder="Write what is in your heart…" aria-label="New journal entry" />
        <div className="row-end"><button className="btn primary" disabled={!text.trim()} onClick={add}>Save entry</button></div>
      </div>
      {entries.length === 0 ? (
        <Empty icon={Moon} title="Your journal is waiting">There is no right way to begin. A single sentence is enough.</Empty>
      ) : (
        <>
          <Tabs value={filter} onChange={setFilter} options={[{ id: 'all', label: 'All' }, ...TYPES]} />
          <ul className="entries">
            {shown.map(e => (
              <li key={e.id} className="entry">
                <div className="entry-head">
                  <span className="entry-date">{dayLabel(e.date, { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}</span>
                  <span className="pill">{TYPES.find(t => t.id === e.type)?.label}</span>
                  <span className="spacer" />
                  <DeleteButton onClick={() => confirm('Delete this entry?') && update(s => { s.spirit.entries = s.spirit.entries.filter(x => x.id !== e.id); })} />
                </div>
                <Field value={e.text} onChange={v => update(s => { s.spirit.entries.find(x => x.id === e.id).text = v; })} serif rows={2} />
              </li>
            ))}
          </ul>
        </>
      )}
    </Section>
  );
}

function Quotes() {
  const { state, update } = useStore();
  const [text, setText] = useState('');
  const [source, setSource] = useState('');
  const add = e => {
    e.preventDefault();
    if (!text.trim()) return;
    update(s => { s.spirit.quotes.unshift({ id: uid(), text: text.trim(), source: source.trim() }); });
    setText(''); setSource('');
  };
  return (
    <Section kicker="Words that hold me" title="Quotes & scriptures">
      <form className="quote-form" onSubmit={add}>
        <textarea className="serif-input" rows={2} value={text} onChange={e => setText(e.target.value)} placeholder="A verse, a line, a teaching…" aria-label="Quote" />
        <div className="add-row">
          <input className="text-input" value={source} onChange={e => setSource(e.target.value)} placeholder="Source (optional)" aria-label="Source" />
          <button className="btn ghost" type="submit" disabled={!text.trim()}>Save</button>
        </div>
      </form>
      {state.spirit.quotes.length > 0 && (
        <div className="quotes">
          {state.spirit.quotes.map(q => (
            <figure key={q.id}>
              <blockquote>{q.text}</blockquote>
              <figcaption>{q.source && <>— {q.source}</>}<DeleteButton onClick={() => update(s => { s.spirit.quotes = s.spirit.quotes.filter(x => x.id !== q.id); })} /></figcaption>
            </figure>
          ))}
        </div>
      )}
    </Section>
  );
}
