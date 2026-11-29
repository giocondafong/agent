import { ENERGY, STATUS } from '../data.js';
import { uid, useStore } from '../store.jsx';
import { AutoText, CheckList, DeleteButton, Empty, Field, Progress, Section, Select, Tag } from '../components/ui.jsx';

const blank = title => ({ id: uid(), title, objective: '', why: '', outcome: '', nextAction: '', status: 'todo', deadline: '', energy: 'medium', progress: 0, active: true, actions: [] });

export default function Focus() {
  const { state, update } = useStore();
  const all = state.focus.priorities;
  const active = all.filter(p => p.active !== false);
  const later = all.filter(p => p.active === false);
  const set = (id, patch) => update(s => { Object.assign(s.focus.priorities.find(p => p.id === id), patch); });

  const add = () => update(s => {
    const n = s.focus.priorities.filter(p => p.active !== false).length;
    s.focus.priorities.push({ ...blank('Nueva prioridad'), active: n < 3 });
  });

  return (
    <>
      <Section kicker="Foco de 90 días" title="Tres prioridades, como mucho">
        <div className="grid-2">
          <label className="field"><span className="field-label">Periodo</span>
            <input className="text-input" value={state.focus.label} placeholder="p. ej., diciembre 2026 – febrero 2027" onChange={e => update(s => { s.focus.label = e.target.value; })} />
          </label>
          <Field label="Nota para mí" value={state.focus.note} onChange={v => update(s => { s.focus.note = v; })} rows={1} />
        </div>
        {active.length === 0 && <Empty title="¿Qué importa ahora?">Elige hasta tres prioridades. Todo lo demás puede esperar en «Más adelante», sin culpa.</Empty>}
        <div className="focus-list">
          {active.map((p, i) => <PriorityCard key={p.id} p={p} n={i + 1} set={set} />)}
        </div>
        {active.length < 3
          ? <button className="btn ghost" onClick={add}>+ Añadir una prioridad</button>
          : <p className="muted small">Tienes tres prioridades activas. Si aparece algo nuevo, ¿cuál podría pasar a «Más adelante»?</p>}
      </Section>

      <Section kicker="Sin culpa" title="Más adelante">
        {later.length === 0 && <p className="empty-line">Aquí descansan las prioridades que no son para ahora.</p>}
        <ul className="later-list">
          {later.map(p => (
            <li key={p.id}>
              <AutoText className="pair-text" value={p.title} onChange={v => set(p.id, { title: v })} aria-label="Prioridad" />
              <button className="text-btn" disabled={active.length >= 3} onClick={() => set(p.id, { active: true })} title={active.length >= 3 ? 'Ya tienes tres activas' : ''}>Traer a ahora</button>
              <DeleteButton onClick={() => update(s => { s.focus.priorities = s.focus.priorities.filter(x => x.id !== p.id); })} />
            </li>
          ))}
        </ul>
        <button className="text-btn" onClick={() => update(s => { s.focus.priorities.push({ ...blank('Algo para más adelante'), active: false }); })}>+ Guardar algo para más adelante</button>
      </Section>
    </>
  );
}

function PriorityCard({ p, n, set }) {
  const { update } = useStore();
  return (
    <article className="focus-card">
      <div className="focus-head">
        <span className="q-num">{n}</span>
        <AutoText className="focus-title" value={p.title} onChange={v => set(p.id, { title: v })} aria-label="Prioridad" />
        <Tag kind={p.tag} onAccept={() => set(p.id, { tag: undefined })} />
        <button className="text-btn" onClick={() => set(p.id, { active: false })}>Pasar a más adelante</button>
        <DeleteButton onClick={() => confirm('¿Eliminar esta prioridad?') && update(s => { s.focus.priorities = s.focus.priorities.filter(x => x.id !== p.id); })} />
      </div>
      <div className="grid-2">
        <Field label="Objetivo" value={p.objective} onChange={v => set(p.id, { objective: v })} rows={1} />
        <Field label="Por qué importa" value={p.why} onChange={v => set(p.id, { why: v })} rows={1} />
        <Field label="Resultado que deseo" value={p.outcome} onChange={v => set(p.id, { outcome: v })} rows={1} />
        <Field label="Siguiente paso" value={p.nextAction} onChange={v => set(p.id, { nextAction: v })} rows={1} />
      </div>
      <div className="focus-meta">
        <label><span className="kicker">Estado</span><Select value={p.status} onChange={v => set(p.id, { status: v })} options={STATUS} label="Estado" /></label>
        <label><span className="kicker">Energía que requiere</span><Select value={p.energy} onChange={v => set(p.id, { energy: v })} options={ENERGY} label="Energía" /></label>
        <label><span className="kicker">Fecha (si aplica)</span><input type="date" className="date-input" value={p.deadline} onChange={e => set(p.id, { deadline: e.target.value })} /></label>
        <label className="progress-field"><span className="kicker">Avance · {p.progress || 0}%</span>
          <input type="range" min="0" max="100" step="5" value={p.progress || 0} onChange={e => set(p.id, { progress: Number(e.target.value) })} style={{ '--p': (p.progress || 0) + '%' }} aria-label="Avance" />
        </label>
      </div>
      <Progress value={(p.progress || 0) / 100} tone="forest" />
      <p className="field-label">Acciones posibles</p>
      <CheckList items={p.actions || []} onChange={v => set(p.id, { actions: v })} placeholder="Una acción posible…" />
    </article>
  );
}
