import { Plus } from 'lucide-react';
import { PATTERN_PROMPTS } from '../data.js';
import { dayKey, dayLabel, uid, useStore } from '../store.jsx';
import { AddRow, AutoText, DeleteButton, Empty, Field, Section } from '../components/ui.jsx';

/** Purpose emerges from living: recurring themes, noted each time they show up again. */
export default function Patterns() {
  const { state, update } = useStore();
  const themes = [...state.ikigai.themes].sort((a, b) => (b.seen?.length || 0) - (a.seen?.length || 0));
  const setT = (id, fn) => update(s => fn(s.ikigai.themes.find(t => t.id === id)));

  return (
    <>
      <Section kicker="Patrones que estoy descubriendo" title="Temas que vuelven">
        <p className="muted small">Cada vez que un tema reaparezca en tu vida —en una conversación, un proyecto, algo que te emocionó— pulsa «Ha vuelto». Con el tiempo verás qué se repite.</p>
        {themes.length === 0 && <Empty title="Todavía no hay temas">¿Qué palabra, causa o actividad aparece una y otra vez en tu historia?</Empty>}
        <ul className="themes">
          {themes.map(t => (
            <li key={t.id}>
              <span className="theme-count" title="Veces que ha aparecido">{t.seen?.length || 0}</span>
              <div className="theme-body">
                <AutoText className="pair-text strong" value={t.text} onChange={v => setT(t.id, x => { x.text = v; })} aria-label="Tema" />
                <AutoText className="pair-sub" value={t.note} placeholder="Dónde lo noté…" onChange={v => setT(t.id, x => { x.note = v; })} aria-label="Nota" />
                {t.seen?.length > 0 && <span className="muted small">Última vez: {dayLabel(t.seen[t.seen.length - 1])}</span>}
              </div>
              <button className="btn ghost small" onClick={() => setT(t.id, x => { x.seen = [...(x.seen || []), dayKey()]; })}><Plus size={13} /> Ha vuelto</button>
              <DeleteButton onClick={() => update(s => { s.ikigai.themes = s.ikigai.themes.filter(x => x.id !== t.id); })} />
            </li>
          ))}
        </ul>
        <AddRow placeholder="Un tema que se repite en mi vida" onAdd={text => update(s => { s.ikigai.themes.push({ id: uid(), text, note: '', seen: [dayKey()] }); })} />
      </Section>

      <Section kicker="Preguntas para vivir, no solo pensar" title="Lo que voy aprendiendo de mí">
        <div className="grid-2">
          {PATTERN_PROMPTS.map(p => (
            <Field key={p.id} label={p.q} value={state.ikigai.patterns[p.id]} onChange={v => update(s => { s.ikigai.patterns[p.id] = v; })} rows={3} serif />
          ))}
        </div>
      </Section>
    </>
  );
}
