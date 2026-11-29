import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { FLOW_CATS, FLOW_QUESTIONS } from '../data.js';
import { dayKey, dayLabel, uid, useStore } from '../store.jsx';
import { AddRow, CheckList, DeleteButton, Empty, Field, PageHeader, Section, Tabs, Tag } from '../components/ui.jsx';

export default function Flow() {
  const { state, update } = useStore();
  const f = state.flow;
  const [cat, setCat] = useState(FLOW_CATS[0]);
  const [filter, setFilter] = useState('all');
  const shown = filter === 'all' ? f.activities : f.activities.filter(a => a.cat === filter);
  const daysSince = k => Math.floor((new Date() - new Date(k + 'T00:00:00')) / 86400000);

  return (
    <div className="page">
      <PageHeader eyebrow="Mi flow y alegría" title="Donde el tiempo desaparece" intro="El flow es ese estado en el que te absorbe por completo lo que haces. Darte cuenta de cuándo ocurre es uno de los caminos más claros hacia tu ikigai." />

      <Section kicker="Cinco preguntas" title="Escuchar lo que me da vida">
        <div className="grid-2">
          {FLOW_QUESTIONS.map(q => (
            <Field key={q.id} label={q.q} value={f.answers[q.id]} onChange={v => update(s => { s.flow.answers[q.id] = v; })} rows={3} serif />
          ))}
        </div>
      </Section>

      <Section kicker="Mis actividades de flow" title="Actividades que me llevan al flow">
        <AddRow placeholder="Una actividad que me absorbe…" onAdd={text => update(s => { s.flow.activities.push({ id: uid(), text, cat, last: '' }); })}>
          <select className="mini-select" value={cat} onChange={e => setCat(e.target.value)} aria-label="Categoría">
            {FLOW_CATS.map(c => <option key={c}>{c}</option>)}
          </select>
        </AddRow>
        <Tabs value={filter} onChange={setFilter} options={[{ id: 'all', label: `Todas · ${f.activities.length}` }, ...FLOW_CATS.filter(c => f.activities.some(a => a.cat === c)).map(c => ({ id: c, label: c }))]} />
        {f.activities.length === 0 ? (
          <Empty icon={Sparkles} title="Todavía no hay actividades">Piensa en la última vez que te olvidaste de mirar el reloj. ¿Qué estabas haciendo?</Empty>
        ) : (
          <ul className="activity-list">
            {shown.map(a => (
              <li key={a.id}>
                <span className="pill">{a.cat}</span>
                <input className="inline-input" value={a.text} onChange={e => update(s => { s.flow.activities.find(x => x.id === a.id).text = e.target.value; })} aria-label="Editar actividad" />
                <Tag kind={a.tag} onAccept={() => update(s => { delete s.flow.activities.find(x => x.id === a.id).tag; })} />
                <span className="last-done">
                  {a.last ? <>{daysSince(a.last) === 0 ? 'hoy' : `hace ${daysSince(a.last)} ${daysSince(a.last) === 1 ? 'día' : 'días'}`}</> : <span className="muted">sin registrar</span>}
                </span>
                <button className="text-btn" onClick={() => update(s => { s.flow.activities.find(x => x.id === a.id).last = dayKey(); })} title={a.last ? `Última vez: ${dayLabel(a.last)}` : ''}>Lo hice hoy</button>
                <DeleteButton onClick={() => update(s => { s.flow.activities = s.flow.activities.filter(x => x.id !== a.id); })} />
              </li>
            ))}
          </ul>
        )}
      </Section>

      <div className="grid-2">
        <Section kicker="Pequeños placeres" title="Mi lista de alegrías">
          <CheckList items={f.joy} onChange={v => update(s => { s.flow.joy = v; })} placeholder="Algo pequeño que me hace feliz…" empty="La luz de la mañana, un buen libro, una llamada larga con una amistad…" checkable={false} />
        </Section>
        <Section kicker="Experiencias" title="Lo que quiero vivir en 2027">
          <CheckList items={f.experiences} onChange={v => update(s => { s.flow.experiences = v; })} placeholder="Algo que quiero vivir este año…" empty="Un lugar, una sensación, una primera vez…" />
        </Section>
      </div>
    </div>
  );
}
