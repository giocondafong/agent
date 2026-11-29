import { GROWTH_LISTS } from '../data.js';
import { monthKey, monthLabel, useStore } from '../store.jsx';
import { CheckList, PageHeader, Section } from '../components/ui.jsx';

export default function Growth() {
  const { state, update } = useStore();
  const g = state.growth;
  const m = monthKey();

  return (
    <div className="page">
      <PageHeader eyebrow="Career & Personal Growth" title="Growing with intention" intro="Learning and work can be deeply meaningful — and they are one part of a much larger life." />

      <aside className="reminder">
        <p>Career is part of my life, <em>not my entire identity.</em></p>
      </aside>

      <Section kicker={monthLabel(m)} title="This month I want to learn">
        <CheckList items={g.learning[m] || []} onChange={v => update(s => { s.growth.learning[m] = v; })} placeholder="A learning goal for this month…" empty="One thing you’d love to understand better by the end of the month." />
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
