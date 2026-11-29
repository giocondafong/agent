import { useStore } from '../store.jsx';
import { CheckList, PageHeader } from '../components/ui.jsx';

const MONTHS = ['January – March', 'April – June', 'July – September', 'October – December'];

export default function Journey() {
  const { state, update } = useStore();
  const now = new Date();
  const currentQ = now.getFullYear() === 2027 ? Math.floor(now.getMonth() / 3) : now.getFullYear() < 2027 ? -1 : 4;

  return (
    <div className="page">
      <PageHeader eyebrow="2027 Life Journey" title="A year in four movements" intro="Each quarter has a theme — a gentle lens for where to place your attention. Edit the names and themes so they feel like yours." />
      {currentQ === -1 && <p className="muted">2027 begins soon. This is a lovely moment to set your intentions.</p>}
      <ol className="journey">
        {state.journey.map((q, i) => {
          const set = fn => update(s => fn(s.journey[i]));
          const done = q.goals.filter(g => g.done).length;
          return (
            <li key={q.id} className={`quarter ${i === currentQ ? 'current' : ''}`}>
              <div className="quarter-head">
                <span className="q-num">Q{i + 1}</span>
                <span className="q-months">{MONTHS[i]} 2027</span>
                {i === currentQ && <span className="pill">Now</span>}
              </div>
              <input className="q-name" value={q.name} onChange={e => set(x => { x.name = e.target.value; })} aria-label={`Q${i + 1} name`} />
              <textarea className="q-theme" rows={2} value={q.theme} onChange={e => set(x => { x.theme = e.target.value; })} aria-label={`Q${i + 1} themes`} />
              <p className="kicker">Intentions {q.goals.length > 0 && `· ${done} of ${q.goals.length} lived`}</p>
              <CheckList items={q.goals} onChange={v => set(x => { x.goals = v; })} placeholder="Add an intention…" />
            </li>
          );
        })}
      </ol>
    </div>
  );
}
