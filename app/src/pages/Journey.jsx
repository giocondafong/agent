import { useStore } from '../store.jsx';
import { CheckList, PageHeader } from '../components/ui.jsx';

const MONTHS = ['Enero – marzo', 'Abril – junio', 'Julio – septiembre', 'Octubre – diciembre'];

export default function Journey() {
  const { state, update } = useStore();
  const now = new Date();
  const currentQ = now.getFullYear() === 2027 ? Math.floor(now.getMonth() / 3) : now.getFullYear() < 2027 ? -1 : 4;

  return (
    <div className="page">
      <PageHeader eyebrow="Mi viaje 2027" title="Un año en cuatro movimientos" intro="Cada trimestre tiene un tema: una forma amable de decidir dónde poner tu atención. Edita los nombres y los temas para que se sientan tuyos." />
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
    </div>
  );
}
