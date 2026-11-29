import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { ADMIN_LISTS } from '../data.js';
import { dayKey, dayLabel, uid, useStore } from '../store.jsx';
import { CheckList, DeleteButton, Field, Section } from '../components/ui.jsx';
import { newItem } from './Board.jsx';

/** Home and life administration. Nothing here is invented: dates and documents are entered by hand. */
export default function Admin({ go }) {
  const { state, update } = useStore();
  const [ev, setEv] = useState({ title: '', date: '' });
  const [doc, setDoc] = useState({ name: '', expiry: '' });
  const [task, setTask] = useState('');
  const today = dayKey();
  const adminItems = state.items.filter(i => (i.category === 'Gestiones' || i.category === 'Casa' || i.kind === 'admin') && i.status !== 'done' && i.bucket !== 'letgo');
  const events = [...state.events].sort((a, b) => (a.date || '').localeCompare(b.date || ''));

  return (
    <>
      <Section kicker="Casa y gestiones" title="Mi vida práctica, en orden">
        <p className="muted small">Añade tú las fechas, documentos y trámites. La app no inventa plazos ni información legal.</p>
        <Field label="Trayectos, rutinas y lo que conviene recordar" value={state.admin.commute} onChange={v => update(s => { s.admin.commute = v; })} rows={2} />
      </Section>

      <Section kicker="Fechas importantes" title="Citas, plazos y eventos con sentido">
        <form className="add-row" onSubmit={e => { e.preventDefault(); if (!ev.title.trim()) return; update(s => { s.events.push({ id: uid(), title: ev.title.trim(), date: ev.date, notes: '' }); }); setEv({ title: '', date: '' }); }}>
          <input className="text-input" value={ev.title} onChange={e => setEv({ ...ev, title: e.target.value })} placeholder="Una cita, un plazo, un cumpleaños, un viaje…" aria-label="Evento" />
          <input type="date" className="date-input" value={ev.date} onChange={e => setEv({ ...ev, date: e.target.value })} aria-label="Fecha" />
          <button className="btn ghost" type="submit">Añadir</button>
        </form>
        <ul className="dated">
          {events.map(e => (
            <li key={e.id} className={e.date && e.date < today ? 'past' : ''}>
              <input type="date" className="date-input" value={e.date} onChange={x => update(s => { s.events.find(y => y.id === e.id).date = x.target.value; })} aria-label="Fecha" />
              <input className="inline-input" value={e.title} onChange={x => update(s => { s.events.find(y => y.id === e.id).title = x.target.value; })} aria-label="Evento" />
              <DeleteButton onClick={() => update(s => { s.events = s.events.filter(y => y.id !== e.id); })} />
            </li>
          ))}
        </ul>
        {!events.length && <p className="empty-line">Las fechas que añadas aparecerán en Inicio cuando se acerquen.</p>}
      </Section>

      <Section kicker="Documentos" title="Lo que conviene tener localizado">
        <form className="add-row" onSubmit={e => { e.preventDefault(); if (!doc.name.trim()) return; update(s => { s.admin.documents.push({ id: uid(), name: doc.name.trim(), expiry: doc.expiry, location: '', notes: '' }); }); setDoc({ name: '', expiry: '' }); }}>
          <input className="text-input" value={doc.name} onChange={e => setDoc({ ...doc, name: e.target.value })} placeholder="Nombre del documento" aria-label="Documento" />
          <label className="row-gap small muted">Caduca <input type="date" className="date-input" value={doc.expiry} onChange={e => setDoc({ ...doc, expiry: e.target.value })} aria-label="Caducidad" /></label>
          <button className="btn ghost" type="submit">Añadir</button>
        </form>
        <ul className="docs">
          {state.admin.documents.map(d => {
            const set = patch => update(s => { Object.assign(s.admin.documents.find(x => x.id === d.id), patch); });
            return (
              <li key={d.id}>
                <input className="inline-input strong" value={d.name} onChange={e => set({ name: e.target.value })} aria-label="Documento" />
                <label className="small muted">Caduca <input type="date" className="date-input" value={d.expiry} onChange={e => set({ expiry: e.target.value })} /></label>
                <input className="inline-input" value={d.location} placeholder="Dónde está guardado" onChange={e => set({ location: e.target.value })} aria-label="Ubicación" />
                <input className="inline-input" value={d.notes} placeholder="Notas" onChange={e => set({ notes: e.target.value })} aria-label="Notas" />
                <DeleteButton onClick={() => update(s => { s.admin.documents = s.admin.documents.filter(x => x.id !== d.id); })} />
              </li>
            );
          })}
        </ul>
        {!state.admin.documents.length && <p className="empty-line">Pasaporte, permisos, contratos, seguros… solo lo que tú decidas apuntar.</p>}
      </Section>

      <Section kicker="Trámites" title="Gestiones pendientes" actions={<button className="link" onClick={() => go('plan')}>Ver en el tablero <ArrowRight size={14} /></button>}>
        <form className="add-row" onSubmit={e => { e.preventDefault(); if (!task.trim()) return; update(s => { s.items.unshift(newItem(task.trim(), 'admin', { category: 'Gestiones', bucket: 'next', energy: 'low' })); }); setTask(''); }}>
          <input className="text-input" value={task} onChange={e => setTask(e.target.value)} placeholder="Un trámite o gestión" aria-label="Nueva gestión" />
          <button className="btn ghost" type="submit">Añadir</button>
        </form>
        <ul className="dated">
          {adminItems.map(i => (
            <li key={i.id}>
              <span className="muted small">{i.due ? dayLabel(i.due, { day: 'numeric', month: 'short' }) : '—'}</span>
              <span>{i.title}</span>
              <button className="text-btn" onClick={() => update(s => { s.items.find(x => x.id === i.id).status = 'done'; })}>Hecho</button>
            </li>
          ))}
        </ul>
      </Section>

      <div className="grid-2">
        {ADMIN_LISTS.map(l => (
          <Section key={l.id} title={l.label} className="compact-section">
            <CheckList items={state.admin.lists[l.id] || []} onChange={v => update(s => { s.admin.lists[l.id] = v; })} placeholder="Añadir…" />
          </Section>
        ))}
      </div>
    </>
  );
}
