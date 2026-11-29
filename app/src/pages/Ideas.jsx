import { useState } from 'react';
import { Lightbulb } from 'lucide-react';
import { IDEA_NATURE, IDEA_STATES, MAX_ACTIVE_IDEAS, labelOf } from '../data.js';
import { uid, useStore } from '../store.jsx';
import { AutoText, DeleteButton, Empty, Field, Section, Select, Tag } from '../components/ui.jsx';

/** Capture ideas freely; only one or two side projects are ever active at once. */
export default function Ideas() {
  const { state, update } = useStore();
  const [title, setTitle] = useState('');
  const [open, setOpen] = useState(null);
  const active = state.ideas.filter(i => i.state === 'active').length;

  const add = e => {
    e.preventDefault();
    if (!title.trim()) return;
    update(s => { s.ideas.unshift({ id: uid(), title: title.trim(), description: '', state: 'captured', nature: 'interesting', notes: '', created: new Date().toISOString() }); });
    setTitle('');
  };
  const set = (id, patch) => update(s => { Object.assign(s.ideas.find(x => x.id === id), patch); });
  const setState = (idea, v) => {
    if (v === 'active' && idea.state !== 'active' && active >= MAX_ACTIVE_IDEAS) {
      alert(`Ya tienes ${active} ideas activas. Para activar esta, pausa antes otra. Lo demás puede esperar sin perderse.`);
      return;
    }
    set(idea.id, { state: v });
  };

  return (
    <Section kicker={`Incubadora de ideas · ${active} de ${MAX_ACTIVE_IDEAS} activas como máximo`} title="Guardar ideas sin convertirlas en obligaciones">
      <p className="muted small">Capturar una idea no te compromete a nada. Aquí puede esperar el tiempo que haga falta.</p>
      <form className="capture" onSubmit={add}>
        <Lightbulb size={18} strokeWidth={1.3} />
        <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Una idea, tal cual llega…" aria-label="Nueva idea" />
        <button className="btn primary" type="submit">Guardar idea</button>
      </form>
      {state.ideas.length === 0 && <Empty icon={Lightbulb} title="La bandeja de ideas está vacía">Escribe aquí cualquier idea de negocio, proyecto o experimento, sin ordenarla todavía.</Empty>}
      <div className="idea-board">
        {IDEA_STATES.map(st => {
          const col = state.ideas.filter(i => i.state === st.id);
          if (!col.length && ['paused', 'archived'].includes(st.id)) return null;
          return (
            <section key={st.id} className={`idea-col st-${st.id}`}>
              <header><h3>{st.label}</h3><span className="muted small">{col.length}</span></header>
              <ul>
                {col.map(i => (
                  <li key={i.id} className="idea">
                    <div className="pair-main">
                      <button className="idea-title" onClick={() => setOpen(open === i.id ? null : i.id)}>{i.title}</button>
                      <Tag kind={i.tag} onAccept={() => set(i.id, { tag: undefined })} />
                    </div>
                    <span className="muted small">{labelOf(IDEA_NATURE, i.nature)}</span>
                    {open === i.id && (
                      <div className="item-edit">
                        <AutoText className="pair-text strong" value={i.title} onChange={v => set(i.id, { title: v })} aria-label="Idea" />
                        <div className="item-grid">
                          <label><span className="kicker">Estado</span><Select value={i.state} onChange={v => setState(i, v)} options={IDEA_STATES} label="Estado" /></label>
                          <label><span className="kicker">¿Qué es, de verdad?</span><Select value={i.nature} onChange={v => set(i.id, { nature: v })} options={IDEA_NATURE} label="Naturaleza" /></label>
                        </div>
                        <Field label="Descripción" value={i.description} onChange={v => set(i.id, { description: v })} rows={2} />
                        <Field label="Notas e hipótesis" value={i.notes} onChange={v => set(i.id, { notes: v })} rows={2} />
                        <div className="row-gap"><span className="spacer" />
                          <DeleteButton onClick={() => confirm('¿Eliminar esta idea?') && update(s => { s.ideas = s.ideas.filter(x => x.id !== i.id); })} />
                        </div>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </Section>
  );
}
