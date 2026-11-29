import { QUARTER_LISTS, QUARTER_MONTHS } from '../data.js';
import { useStore } from '../store.jsx';
import { AutoText, CheckList, Field, Section } from '../components/ui.jsx';

/** Four quarters with themes. Not every quarter needs measurable goals: some are for rest or joy. */
export default function Journey() {
  const { state, update } = useStore();
  const now = new Date();
  const currentQ = now.getFullYear() === 2027 ? Math.floor(now.getMonth() / 3) : -1;

  return (
    <Section kicker="Mi 2027" title="Un año en cuatro movimientos">
      <p className="muted">Algunos trimestres serán para recuperarte, estabilizarte, explorar o disfrutar. También cuentan.</p>
      <ol className="quarters">
        {state.journey.map((q, i) => {
          const set = fn => update(s => fn(s.journey[i]));
          return (
            <li key={q.id} className={`quarter-full ${i === currentQ ? 'current' : ''}`}>
              <header className="quarter-top">
                <span className="q-num">T{i + 1}</span>
                <span className="q-months">{QUARTER_MONTHS[i]} 2027</span>
                {i === currentQ && <span className="pill">Ahora</span>}
              </header>
              <AutoText className="q-name" value={q.name} onChange={v => set(x => { x.name = v; })} aria-label={`Nombre del T${i + 1}`} />
              <AutoText className="q-theme" value={q.theme} onChange={v => set(x => { x.theme = v; })} aria-label={`Tema del T${i + 1}`} />
              <div className="quarter-grid">
                {QUARTER_LISTS.map(l => (
                  <div key={l.id}>
                    <p className="kicker">{l.label}</p>
                    <CheckList items={q[l.id] || []} onChange={v => set(x => { x[l.id] = v; })} placeholder="Añadir…" checkable={l.id !== 'habits'} />
                  </div>
                ))}
              </div>
              <div className="grid-3">
                <Field label="Cómo quiero sentirme" value={q.feel} onChange={v => set(x => { x.feel = v; })} rows={1} serif />
                <Field label="Qué quiero dejar de hacer" value={q.stop} onChange={v => set(x => { x.stop = v; })} rows={1} serif />
                <Field label="Reflexión del trimestre" value={q.reflection} onChange={v => set(x => { x.reflection = v; })} rows={1} serif placeholder="Al terminar el trimestre…" />
              </div>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}
