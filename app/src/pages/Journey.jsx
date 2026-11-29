import { ArrowDown, ArrowUp } from 'lucide-react';
import { uid, useStore } from '../store.jsx';
import { AddRow, AutoText, CheckList, DeleteButton, Empty, Field, PageHeader, Section, Tag } from '../components/ui.jsx';

const MONTHS = ['Enero – marzo', 'Abril – junio', 'Julio – septiembre', 'Octubre – diciembre'];

export default function Journey() {
  const { state, update } = useStore();
  const now = new Date();
  const currentQ = now.getFullYear() === 2027 ? Math.floor(now.getMonth() / 3) : now.getFullYear() < 2027 ? -1 : 4;

  return (
    <div className="page">
      <PageHeader eyebrow="Mi viaje 2027" title="Un año en cuatro movimientos" intro="Cada trimestre tiene un tema: una forma amable de decidir dónde poner tu atención. Edita los nombres y los temas para que se sientan tuyos." />

      <Priorities />
      <Plan90 />

      <Section kicker="Los cuatro trimestres" title="El año completo">
        {currentQ === -1 && <p className="muted">2027 empieza pronto. Es un momento precioso para fijar tus intenciones.</p>}
        <ol className="journey">
          {state.journey.map((q, i) => {
            const set = fn => update(s => fn(s.journey[i]));
            const done = q.goals.filter(g => g.done).length;
            return (
              <li key={q.id} className={`quarter ${i === currentQ ? 'current' : ''}`}>
                <div className="quarter-head">
                  <span className="q-num">T{i + 1}</span>
                  <span className="q-months">{MONTHS[i]} 2027</span>
                  {i === currentQ && <span className="pill">Ahora</span>}
                </div>
                <input className="q-name" value={q.name} onChange={e => set(x => { x.name = e.target.value; })} aria-label={`Nombre del T${i + 1}`} />
                <textarea className="q-theme" rows={2} value={q.theme} onChange={e => set(x => { x.theme = e.target.value; })} aria-label={`Temas del T${i + 1}`} />
                <p className="kicker">Intenciones {q.goals.length > 0 && `· ${done} de ${q.goals.length} vividas`}</p>
                <CheckList items={q.goals} onChange={v => set(x => { x.goals = v; })} placeholder="Añade una intención…" />
              </li>
            );
          })}
        </ol>
      </Section>
    </div>
  );
}

function Priorities() {
  const { state, update } = useStore();
  const list = state.priorities;
  const move = (i, d) => update(s => { const a = s.priorities; [a[i], a[i + d]] = [a[i + d], a[i]]; });
  return (
    <Section kicker="Mis prioridades 2027" title="Más alineación, no solo más éxito">
      {list.length === 0 && <p className="empty-line">¿Qué importa de verdad este año? Ordénalo de más a menos importante.</p>}
      <ol className="priorities">
        {list.map((p, i) => (
          <li key={p.id}>
            <span className="prio-num">{i + 1}</span>
            <input className="inline-input" value={p.text} onChange={e => update(s => { s.priorities[i].text = e.target.value; })} aria-label={`Prioridad ${i + 1}`} />
            <Tag kind={p.tag} onAccept={() => update(s => { delete s.priorities[i].tag; })} />
            <span className="prio-actions">
              <button className="icon-btn subtle" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Subir"><ArrowUp size={14} /></button>
              <button className="icon-btn subtle" disabled={i === list.length - 1} onClick={() => move(i, 1)} aria-label="Bajar"><ArrowDown size={14} /></button>
              <DeleteButton onClick={() => update(s => { s.priorities.splice(i, 1); })} />
            </span>
          </li>
        ))}
      </ol>
      <AddRow placeholder="Añade una prioridad" onAdd={text => update(s => { s.priorities.push({ id: uid(), text }); })} />
    </Section>
  );
}

function Plan90() {
  const { state, update } = useStore();
  const plan = state.plan90;
  const addMonth = () => update(s => { s.plan90.months.push({ id: uid(), title: `Mes ${s.plan90.months.length + 1}`, focus: '', items: [] }); });
  return (
    <Section kicker={plan.start ? `Plan de 90 días · ${plan.start}` : 'Plan de 90 días'} title="Pocas cosas, bien vividas"
      actions={plan.months.length < 3 && <button className="btn ghost" onClick={addMonth}>Añadir mes</button>}>
      {plan.note && <Field value={plan.note} onChange={v => update(s => { s.plan90.note = v; })} rows={2} />}
      {plan.months.length === 0 ? (
        <Empty title="Tu plan de 90 días">Tres meses, dos o tres intenciones por mes. Suficiente para avanzar sin convertir tu vida en un proyecto.</Empty>
      ) : (
        <div className="plan90">
          {plan.months.map((m, i) => (
            <div key={m.id} className="plan-month">
              <div className="plan-head">
                <span className="q-num">{i + 1}</span>
                <AutoText className="plan-title" value={m.title} onChange={v => update(s => { s.plan90.months[i].title = v; })} aria-label="Nombre del mes" />
                <DeleteButton onClick={() => confirm('¿Eliminar este mes del plan?') && update(s => { s.plan90.months.splice(i, 1); })} />
              </div>
              <Field value={m.focus} onChange={v => update(s => { s.plan90.months[i].focus = v; })} rows={2} placeholder="El foco de este mes…" />
              <CheckList items={m.items} onChange={v => update(s => { s.plan90.months[i].items = v; })} placeholder="Una intención concreta…" />
            </div>
          ))}
        </div>
      )}
    </Section>
  );
}
