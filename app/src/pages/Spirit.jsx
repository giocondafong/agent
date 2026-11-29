import { useState } from 'react';
import { Moon } from 'lucide-react';
import { SPIRIT_PROMPTS } from '../data.js';
import { dayKey, dayLabel, uid, useStore } from '../store.jsx';
import { DeleteButton, Empty, Field, PageHeader, Section, Tabs, Tag } from '../components/ui.jsx';

const TYPES = [
  { id: 'prayer', label: 'Oración' },
  { id: 'meditation', label: 'Meditación' },
  { id: 'reflection', label: 'Reflexión espiritual' },
];

export default function Spirit() {
  const { state, update } = useStore();
  const sp = state.spirit;
  const today = dayKey();
  const grat = sp.gratitude[today] || ['', '', ''];
  const past = Object.entries(sp.gratitude).filter(([d, l]) => d !== today && l.some(Boolean)).sort(([a], [b]) => b.localeCompare(a)).slice(0, 10);

  return (
    <div className="page spirit">
      <PageHeader eyebrow="Espiritualidad y paz interior" title="Un rincón tranquilo y propio" intro="Un espacio privado para lo que te conecta con algo más grande que tú: la oración, la meditación, el silencio, la naturaleza o simplemente el asombro. Todo lo que escribas aquí se queda en este navegador." />

      <Section kicker={dayLabel(today, { weekday: 'long', month: 'long', day: 'numeric' })} title="Tres cosas que agradezco">
        <ol className="gratitude">
          {[0, 1, 2].map(i => (
            <li key={i}>
              <input className="serif-input line-input" value={grat[i] || ''} placeholder={['Algo pequeño…', 'Alguien…', 'Algo de mí…'][i]}
                onChange={e => update(s => { const l = s.spirit.gratitude[today] || ['', '', '']; l[i] = e.target.value; s.spirit.gratitude[today] = l; })} aria-label={`Gratitud ${i + 1}`} />
            </li>
          ))}
        </ol>
        {past.length > 0 && (
          <details className="past">
            <summary>Gratitud de otros días · {past.length} {past.length === 1 ? 'día' : 'días'}</summary>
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

      <Section kicker="Preguntas amables" title="Preguntas para quedarse con ellas">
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
    <Section kicker="Diario" title="Oración, meditación y reflexión">
      <div className="composer">
        <Tabs value={type} onChange={setType} options={TYPES} />
        <textarea className="serif-input" rows={4} value={text} onChange={e => setText(e.target.value)} placeholder="Escribe lo que hay en tu corazón…" aria-label="Nueva entrada del diario" />
        <div className="row-end"><button className="btn primary" disabled={!text.trim()} onClick={add}>Guardar entrada</button></div>
      </div>
      {entries.length === 0 ? (
        <Empty icon={Moon} title="Tu diario te espera">No hay una forma correcta de empezar. Basta con una frase.</Empty>
      ) : (
        <>
          <Tabs value={filter} onChange={setFilter} options={[{ id: 'all', label: 'Todas' }, ...TYPES]} />
          <ul className="entries">
            {shown.map(e => (
              <li key={e.id} className="entry">
                <div className="entry-head">
                  <span className="entry-date">{dayLabel(e.date, { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}</span>
                  <span className="pill">{TYPES.find(t => t.id === e.type)?.label}</span>
                  <Tag kind={e.tag} onAccept={() => update(s => { delete s.spirit.entries.find(x => x.id === e.id).tag; })} />
                  <span className="spacer" />
                  <DeleteButton onClick={() => confirm('¿Eliminar esta entrada?') && update(s => { s.spirit.entries = s.spirit.entries.filter(x => x.id !== e.id); })} />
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
    <Section kicker="Palabras que me sostienen" title="Citas y textos sagrados">
      <form className="quote-form" onSubmit={add}>
        <textarea className="serif-input" rows={2} value={text} onChange={e => setText(e.target.value)} placeholder="Un versículo, una frase, una enseñanza…" aria-label="Cita" />
        <div className="add-row">
          <input className="text-input" value={source} onChange={e => setSource(e.target.value)} placeholder="Fuente (opcional)" aria-label="Fuente" />
          <button className="btn ghost" type="submit" disabled={!text.trim()}>Guardar</button>
        </div>
      </form>
      {state.spirit.quotes.length > 0 && (
        <div className="quotes">
          {state.spirit.quotes.map(q => (
            <figure key={q.id}>
              <blockquote>{q.text}</blockquote>
              <figcaption><span>{q.source && <>— {q.source} </>}<Tag kind={q.tag} onAccept={() => update(s => { delete s.spirit.quotes.find(x => x.id === q.id).tag; })} /></span><DeleteButton onClick={() => update(s => { s.spirit.quotes = s.spirit.quotes.filter(x => x.id !== q.id); })} /></figcaption>
            </figure>
          ))}
        </div>
      )}
    </Section>
  );
}
