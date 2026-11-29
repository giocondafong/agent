import { useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp, Inbox, Wind } from 'lucide-react';
import { BUCKETS, CATEGORIES, DIMENSIONS, ENERGY, KINDS, PRIORITY, STATUS, labelOf } from '../data.js';
import { dayKey, dayLabel, dayMode, uid, useStore } from '../store.jsx';
import { DeleteButton, Empty, Field, Pills, Select } from '../components/ui.jsx';

export const newItem = (title, kind = 'task', extra = {}) => ({
  id: uid(), title, kind, category: '', description: '', priority: 'medium', due: '', status: 'todo',
  energy: 'medium', dimension: '', notes: '', bucket: 'inbox', created: new Date().toISOString(), ...extra,
});

const ENERGY_OK = { low: ['low'], medium: ['low', 'medium'], high: ['low', 'medium', 'high'] };

export default function Board({ go }) {
  const { state, update } = useStore();
  const [title, setTitle] = useState('');
  const [kind, setKind] = useState('task');
  const [f, setF] = useState({ q: '', category: '', dimension: '', kind: '', byEnergy: false, showDone: false });
  const [dragId, setDragId] = useState(null);
  const [over, setOver] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const energy = state.settings.energy;
  const calm = dayMode(state) === 'calm' && !showAll;

  const capture = e => {
    e.preventDefault();
    const t = title.trim();
    if (!t) return;
    update(s => { s.items.unshift(newItem(t, kind)); });
    setTitle('');
  };

  const match = i =>
    (f.showDone || i.status !== 'done') &&
    (!f.category || i.category === f.category) &&
    (!f.dimension || i.dimension === f.dimension) &&
    (!f.kind || i.kind === f.kind) &&
    (!f.byEnergy || ENERGY_OK[energy].includes(i.energy)) &&
    (!f.q || (i.title + ' ' + i.description + ' ' + i.notes).toLowerCase().includes(f.q.toLowerCase()));
  const visible = state.items.filter(match);
  const move = (id, bucket) => update(s => { const it = s.items.find(x => x.id === id); if (it) it.bucket = bucket; });

  if (calm) {
    const one = state.items.find(i => i.bucket === 'now' && i.status !== 'done' && i.energy === 'low') || state.items.find(i => i.bucket === 'now' && i.status !== 'done');
    return (
      <section className="calm">
        <p className="kicker"><Wind size={12} /> Hoy, versión sencilla</p>
        <h2 className="section-title">Una sola cosa, si puedes</h2>
        {one ? <p className="calm-one">{one.title}</p> : <p className="muted">No hay nada urgente. Descansar también es avanzar.</p>}
        <p className="muted">Todo lo demás puede esperar en su sitio. Si algo te pesa, apúntalo en la bandeja y suéltalo por hoy.</p>
        <form className="add-row" onSubmit={capture}>
          <input className="text-input" value={title} placeholder="Sacarlo de la cabeza…" onChange={e => setTitle(e.target.value)} aria-label="Capturar" />
          <button className="btn ghost" type="submit">Guardar</button>
        </form>
        <button className="text-btn" onClick={() => setShowAll(true)}>Ver el tablero completo</button>
      </section>
    );
  }

  return (
    <>
      <form className="capture" onSubmit={capture}>
        <Inbox size={18} strokeWidth={1.3} />
        <input value={title} onChange={e => setTitle(e.target.value)} placeholder="¿Qué tienes en mente? Escríbelo sin ordenar…" aria-label="Capturar en la bandeja" />
        <Select value={kind} onChange={setKind} options={KINDS} label="Tipo" />
        <button className="btn primary" type="submit">Guardar</button>
      </form>

      <div className="energy-bar">
        <span className="kicker">Mi energía ahora</span>
        <Pills small value={energy} onChange={v => v && update(s => { s.settings.energy = v; })} options={ENERGY} label="Mi energía ahora" />
        <label className="toggle"><input type="checkbox" checked={f.byEnergy} onChange={e => setF({ ...f, byEnergy: e.target.checked })} /> Mostrar solo lo que encaja con mi energía</label>
      </div>

      <div className="filters">
        <input className="text-input" value={f.q} onChange={e => setF({ ...f, q: e.target.value })} placeholder="Buscar…" aria-label="Buscar en el tablero" />
        <Select value={f.category} onChange={v => setF({ ...f, category: v })} options={CATEGORIES} allowEmpty="Todas las categorías" label="Categoría" />
        <Select value={f.dimension} onChange={v => setF({ ...f, dimension: v })} options={DIMENSIONS.map(d => ({ id: d.id, label: d.name }))} allowEmpty="Todas las áreas" label="Área de vida" />
        <Select value={f.kind} onChange={v => setF({ ...f, kind: v })} options={KINDS} allowEmpty="Todos los tipos" label="Tipo" />
        <label className="toggle"><input type="checkbox" checked={f.showDone} onChange={e => setF({ ...f, showDone: e.target.checked })} /> Ver hechas</label>
      </div>

      {state.items.length === 0 ? (
        <Empty icon={Inbox} title="Tu mente, más ligera">Escribe aquí todo lo que te ronda: tareas, ideas, preocupaciones, compras, personas, gestiones. Ordenarlo puede esperar.</Empty>
      ) : (
        <div className="board">
          {BUCKETS.map(b => {
            const col = visible.filter(i => i.bucket === b.id);
            return (
              <section key={b.id} className={`column col-${b.id} ${over === b.id ? 'over' : ''}`}
                onDragOver={e => { if (dragId) { e.preventDefault(); setOver(b.id); } }}
                onDragLeave={() => setOver(null)}
                onDrop={e => { e.preventDefault(); if (dragId) move(dragId, b.id); setDragId(null); setOver(null); }}>
                <header><h3>{b.label}</h3><span className="muted small">{b.hint} · {col.length}</span></header>
                {b.id === 'letgo' && <p className="muted small">Soltar no es fracasar. Es elegir.</p>}
                <ul>
                  {col.map(i => <Item key={i.id} item={i} onDragStart={() => setDragId(i.id)} onDragEnd={() => { setDragId(null); setOver(null); }} go={go} />)}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}

function Item({ item: i, onDragStart, onDragEnd, go }) {
  const { update } = useStore();
  const [open, setOpen] = useState(false);
  const set = patch => update(s => { Object.assign(s.items.find(x => x.id === i.id), patch); });
  const today = dayKey();
  const toIdea = () => update(s => {
    s.ideas.unshift({ id: uid(), title: i.title, description: i.description, state: 'captured', nature: 'interesting', notes: i.notes, created: new Date().toISOString() });
    s.items = s.items.filter(x => x.id !== i.id);
  });
  const toProject = () => update(s => {
    s.projects.unshift({ id: uid(), title: i.title, type: 'project', description: i.description, status: 'paused', dimension: i.dimension, next: '', created: new Date().toISOString() });
    s.items = s.items.filter(x => x.id !== i.id);
  });
  return (
    <li className={`item ${i.status === 'done' ? 'done' : ''} ${open ? 'open' : ''}`} draggable={!open}
      onDragStart={e => { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', i.id); onDragStart(); }} onDragEnd={onDragEnd}>
      <div className="item-head">
        <button className={`check ${i.status === 'done' ? 'on' : ''}`} onClick={() => set({ status: i.status === 'done' ? 'todo' : 'done' })} aria-label={i.status === 'done' ? 'Marcar como pendiente' : 'Marcar como hecha'} />
        <button className="item-title" onClick={() => setOpen(!open)}>
          <span>{i.title}</span>
          <span className="item-meta">
            {i.kind !== 'task' && <span className="pill">{labelOf(KINDS, i.kind)}</span>}
            {i.category && <span>{i.category}</span>}
            <span className={`energy e-${i.energy}`}>energía {labelOf(ENERGY, i.energy).toLowerCase()}</span>
            {i.due && <span className={i.due < today && i.status !== 'done' ? 'late' : ''}>{dayLabel(i.due, { day: 'numeric', month: 'short' })}</span>}
          </span>
        </button>
        {open ? <ChevronUp size={14} className="muted" /> : <ChevronDown size={14} className="muted" />}
      </div>
      {open && (
        <div className="item-edit">
          <input className="text-input" value={i.title} onChange={e => set({ title: e.target.value })} aria-label="Título" />
          <div className="item-grid">
            <label><span className="kicker">Tipo</span><Select value={i.kind} onChange={v => set({ kind: v })} options={KINDS} label="Tipo" /></label>
            <label><span className="kicker">Categoría</span><Select value={i.category} onChange={v => set({ category: v })} options={CATEGORIES} allowEmpty="—" label="Categoría" /></label>
            <label><span className="kicker">Área de vida</span><Select value={i.dimension} onChange={v => set({ dimension: v })} options={DIMENSIONS.map(d => ({ id: d.id, label: d.short }))} allowEmpty="—" label="Área de vida" /></label>
            <label><span className="kicker">Prioridad</span><Select value={i.priority} onChange={v => set({ priority: v })} options={PRIORITY} label="Prioridad" /></label>
            <label><span className="kicker">Estado</span><Select value={i.status} onChange={v => set({ status: v })} options={STATUS} label="Estado" /></label>
            <label><span className="kicker">Energía</span><Select value={i.energy} onChange={v => set({ energy: v })} options={ENERGY} label="Energía" /></label>
            <label><span className="kicker">Fecha</span><input type="date" className="date-input" value={i.due} onChange={e => set({ due: e.target.value })} /></label>
            <label><span className="kicker">Dónde</span><Select value={i.bucket} onChange={v => set({ bucket: v })} options={BUCKETS} label="Columna" /></label>
          </div>
          <Field label="Descripción" value={i.description} onChange={v => set({ description: v })} rows={1} />
          <Field label="Notas" value={i.notes} onChange={v => set({ notes: v })} rows={1} />
          <div className="row-gap">
            {i.kind === 'idea' && <button className="text-btn" onClick={() => { toIdea(); go('plan/ideas'); }}>Llevar a la incubadora <ArrowRight size={12} /></button>}
            {i.kind === 'project' && <button className="text-btn" onClick={() => { toProject(); go('plan/projects'); }}>Convertir en proyecto <ArrowRight size={12} /></button>}
            <span className="spacer" />
            <DeleteButton onClick={() => confirm('¿Eliminar esto?') && update(s => { s.items = s.items.filter(x => x.id !== i.id); })} />
          </div>
        </div>
      )}
      {!open && (
        <div className="move-row" aria-label="Mover a">
          {BUCKETS.filter(b => b.id !== i.bucket && b.id !== 'inbox').map(b => <button key={b.id} onClick={() => set({ bucket: b.id })}>{b.label}</button>)}
        </div>
      )}
    </li>
  );
}
