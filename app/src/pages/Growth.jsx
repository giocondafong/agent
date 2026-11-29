import { GROWTH_LISTS } from '../data.js';
import { monthKey, monthLabel, useStore } from '../store.jsx';
import { CheckList, PageHeader, Section } from '../components/ui.jsx';

export default function Growth() {
  const { state, update } = useStore();
  const g = state.growth;
  const m = monthKey();

  return (
    <div className="page">
      <PageHeader eyebrow="Carrera y crecimiento personal" title="Crecer con intención" intro="El aprendizaje y el trabajo pueden tener mucho sentido, y son una parte de una vida mucho más grande." />

      <aside className="reminder">
        <p>Mi carrera es parte de mi vida, <em>no toda mi identidad.</em></p>
      </aside>

      <Section kicker={monthLabel(m)} title="Este mes quiero aprender">
        <CheckList items={g.learning[m] || []} onChange={v => update(s => { s.growth.learning[m] = v; })} placeholder="Una meta de aprendizaje para este mes…" empty="Algo que te encantaría entender mejor a final de mes." />
      </Section>

      <div className="grid-2">
        {GROWTH_LISTS.map(l => (
          <Section key={l.id} title={l.label} className="compact-section">
            <CheckList items={g[l.id]} onChange={v => update(s => { s.growth[l.id] = v; })} placeholder={l.placeholder} />
          </Section>
        ))}
      </div>
    </div>
  );
}
