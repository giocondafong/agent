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
      <PageHeader eyebrow="Relaciones y moai" title="Mi círculo de apoyo" intro="En Okinawa, un moai es un pequeño grupo de personas que se apoyan durante toda la vida. ¿Quién forma parte del tuyo y cómo puedes cuidarlo?" />

      <Section kicker="Reflexionar" title="Mirar mis relaciones">
        <div className="grid-2">
          {MOAI_PROMPTS.map(p => (
            <Field key={p.id} label={p.q} value={state.moai.prompts[p.id]} onChange={v => update(s => { s.moai.prompts[p.id] = v; })} rows={3} serif />
          ))}
        </div>
      </Section>

      <Section kicker="Personas que quiero cuidar" title="Mi moai">
        <div className="circle-summary">
          {CIRCLES.map(c => <span key={c.id}><strong>{people.filter(p => p.circle === c.id).length}</strong> {c.label}</span>)}
        </div>
        <AddRow placeholder="Nombre de alguien que me importa" label="Añadir persona" onAdd={name => update(s => { s.moai.people.push({ id: uid(), name, circle, note: '', interactions: [] }); })}>
          <select className="mini-select" value={circle} onChange={e => setCircle(e.target.value)} aria-label="Círculo">
            {CIRCLES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </AddRow>
        {people.length === 0 ? (
          <Empty icon={Users} title="Tu moai empieza con un nombre">Añade a alguien con quien quieras seguir en contacto. Las personas con las que hace más tiempo que no conectas aparecerán primero.</Empty>
        ) : (
          <>
            <Tabs value={filter} onChange={setFilter} options={[{ id: 'all', label: 'Todas' }, ...CIRCLES]} />
            <div className="people">
              {sorted.map(p => <Person key={p.id} person={p} />)}
              {sorted.length === 0 && <p className="empty-line">Todavía no hay nadie en este círculo.</p>}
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
          <input className="inline-input person-name" value={p.name} onChange={e => set(x => { x.name = e.target.value; })} aria-label="Nombre" />
          <select className="mini-select bare" value={p.circle} onChange={e => set(x => { x.circle = e.target.value; })} aria-label="Círculo">
            {CIRCLES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </div>
        <span className="last-done">{days === null ? 'Sin momentos registrados' : days === 0 ? 'Conectamos hoy' : `Última conexión hace ${days} ${days === 1 ? 'día' : 'días'}`}</span>
        <DeleteButton onClick={() => confirm(`¿Quitar a ${p.name} de tu lista?`) && update(s => { s.moai.people = s.moai.people.filter(x => x.id !== p.id); })} />
      </div>
      <Field value={p.note} onChange={v => set(x => { x.note = v; })} placeholder="Lo que esta relación significa para mí y cómo quiero cuidarla…" rows={1} />
      <AddRow placeholder="Registra un momento significativo (una llamada, un paseo, una palabra amable…)" label="Registrar" onAdd={text => set(x => { x.interactions.push({ id: uid(), date: dayKey(), text }); })} />
      {logs.length > 0 && (
        <>
          <ul className="log">
            {(open ? logs : logs.slice(0, 2)).map(i => (
              <li key={i.id}>
                <input type="date" className="date-input" value={i.date} max={dayKey()} onChange={e => e.target.value && set(x => { x.interactions.find(y => y.id === i.id).date = e.target.value; })} aria-label="Fecha" />
                <input className="inline-input" value={i.text} onChange={e => set(x => { x.interactions.find(y => y.id === i.id).text = e.target.value; })} aria-label="Momento" />
                <DeleteButton onClick={() => set(x => { x.interactions = x.interactions.filter(y => y.id !== i.id); })} />
              </li>
            ))}
          </ul>
          {logs.length > 2 && <button className="text-btn" onClick={() => setOpen(!open)}>{open ? 'Ver menos' : `Ver los ${logs.length} momentos`}</button>}
        </>
      )}
    </article>
  );
}
