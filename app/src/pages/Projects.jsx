import { useState } from 'react';
import { FolderOpen } from 'lucide-react';
import { DIMENSIONS, MAX_ACTIVE_PROJECTS, PROJECT_TYPES, labelOf } from '../data.js';
import { uid, useStore } from '../store.jsx';
import { AutoText, DeleteButton, Empty, Field, Section, Select, Tabs, Tag } from '../components/ui.jsx';

const PSTATUS = [{ id: 'active', label: 'Activo' }, { id: 'paused', label: 'En pausa' }, { id: 'done', label: 'Terminado' }];

/** Commitments, projects and aspirations are kept apart, so dreams never turn into obligations. */
export default function Projects() {
  const { state, update } = useStore();
  const [type, setType] = useState('project');
  const [title, setTitle] = useState('');
  const [filter, setFilter] = useState('all');
  const active = state.projects.filter(p => p.status === 'active').length;
  const list = state.projects.filter(p => filter === 'all' || p.type === filter);

  const add = e => {
    e.preventDefault();
    if (!title.trim()) return;
    update(s => { s.projects.unshift({ id: uid(), title: title.trim(), type, description: '', status: type === 'aspiration' ? 'paused' : 'paused', dimension: '', next: '', created: new Date().toISOString() }); });
    setTitle('');
  };

  return (
    <Section kicker={`${active} de ${MAX_ACTIVE_PROJECTS} activos sugeridos`} title="Compromisos, proyectos y aspiraciones">
      <dl className="type-legend">
        {PROJECT_TYPES.map(t => <div key={t.id}><dt>{t.label}</dt><dd>{t.hint}</dd></div>)}
      </dl>
      <form className="add-row" onSubmit={add}>
        <input className="text-input" value={title} onChange={e => setTitle(e.target.value)} placeholder="Un nuevo proyecto, compromiso o aspiración" aria-label="Nuevo" />
        <Select value={type} onChange={setType} options={PROJECT_TYPES} label="Tipo" />
        <button className="btn ghost" type="submit">Añadir</button>
      </form>
      {active > MAX_ACTIVE_PROJECTS && <p className="gentle-warn">Tienes {active} proyectos activos. ¿Hay alguno que pueda pausarse sin que pase nada?</p>}
      <Tabs value={filter} onChange={setFilter} options={[{ id: 'all', label: 'Todos' }, ...PROJECT_TYPES]} />
      {list.length === 0 ? <Empty icon={FolderOpen} title="Nada aquí todavía">Los proyectos activos aparecerán también en Inicio cuando tengas energía.</Empty> : (
        <ul className="projects">
          {list.map(p => <ProjectRow key={p.id} p={p} activeCount={active} />)}
        </ul>
      )}
    </Section>
  );
}

function ProjectRow({ p, activeCount }) {
  const { update } = useStore();
  const set = patch => update(s => { Object.assign(s.projects.find(x => x.id === p.id), patch); });
  return (
    <li className={`project st-${p.status}`}>
      <div className="pair-main">
        <AutoText className="pair-text strong" value={p.title} onChange={v => set({ title: v })} aria-label="Título" />
        <Tag kind={p.tag} onAccept={() => set({ tag: undefined })} />
        <span className="pill">{labelOf(PROJECT_TYPES, p.type)}</span>
        <DeleteButton onClick={() => confirm('¿Eliminar?') && update(s => { s.projects = s.projects.filter(x => x.id !== p.id); })} />
      </div>
      <div className="project-meta">
        <Select value={p.type} onChange={v => set({ type: v })} options={PROJECT_TYPES} label="Tipo" />
        <Select value={p.status} onChange={v => {
          if (v === 'active' && p.status !== 'active' && activeCount >= MAX_ACTIVE_PROJECTS && !confirm(`Ya tienes ${activeCount} activos. ¿Seguro que quieres sumar otro ahora?`)) return;
          set({ status: v });
        }} options={PSTATUS} label="Estado" />
        <Select value={p.dimension} onChange={v => set({ dimension: v })} options={DIMENSIONS.map(d => ({ id: d.id, label: d.short }))} allowEmpty="Área de vida" label="Área" />
      </div>
      <div className="grid-2">
        <Field label="Descripción" value={p.description} onChange={v => set({ description: v })} rows={1} />
        <Field label="Siguiente paso" value={p.next} onChange={v => set({ next: v })} rows={1} />
      </div>
    </li>
  );
}
