import { useState } from 'react';
import { History } from 'lucide-react';
import { DIMENSIONS } from '../data.js';
import { evaluationMonths, lifeScore, monthKey, monthLabel, useStore, wheelInsights } from '../store.jsx';
import { LifeWheel, LineChart, RadarChart } from '../components/charts.jsx';
import { Empty, Field, PageHeader, Section, Tabs } from '../components/ui.jsx';

export default function Wheel() {
  const { state, update } = useStore();
  const months = evaluationMonths(state);
  const thisMonth = monthKey();
  const [month, setMonth] = useState(months.includes(thisMonth) ? thisMonth : months[months.length - 1] || thisMonth);
  const [view, setView] = useState('radar');
  const [compareTo, setCompareTo] = useState('');
  const [selected, setSelected] = useState('health');

  const evaluation = state.wheel.evaluations[month];
  const scores = evaluation?.scores || {};
  const compareScores = compareTo ? state.wheel.evaluations[compareTo]?.scores : null;
  const ins = wheelInsights(state);
  const hasThisMonth = months.includes(thisMonth);

  const setScore = (id, v) => update(s => {
    const ev = s.wheel.evaluations[month] || (s.wheel.evaluations[month] = { scores: {} });
    ev.scores[id] = v;
    ev.savedAt = new Date().toISOString();
  });

  const startThisMonth = () => {
    const last = months[months.length - 1];
    update(s => { s.wheel.evaluations[thisMonth] = { scores: { ...(last ? s.wheel.evaluations[last].scores : {}) }, savedAt: new Date().toISOString() }; });
    setMonth(thisMonth);
  };

  const removeMonth = m => {
    if (!confirm(`Delete the evaluation for ${monthLabel(m)}?`)) return;
    update(s => { delete s.wheel.evaluations[m]; });
    const rest = months.filter(x => x !== m);
    setMonth(rest[rest.length - 1] || thisMonth);
    if (compareTo === m) setCompareTo('');
  };

  const dim = DIMENSIONS.find(d => d.id === selected);
  const dimData = state.wheel.dims[selected];
  const setDim = (key, v) => update(s => { s.wheel.dims[selected][key] = v; });
  const sel = scores[selected];

  return (
    <div className="page">
      <PageHeader eyebrow="My Wheel of Life" title="Ten areas, one life" intro="A snapshot, not a grade. Each score simply shows where your energy is flowing and where it might like to go next. Drag a point on the chart or use the sliders to adjust." />

      <div className="toolbar">
        <label className="select-wrap">
          <span className="kicker">Evaluation</span>
          <select value={month} onChange={e => setMonth(e.target.value)}>
            {months.map(m => <option key={m} value={m}>{monthLabel(m)}</option>)}
            {!months.includes(month) && <option value={month}>{monthLabel(month)}</option>}
          </select>
        </label>
        <label className="select-wrap">
          <span className="kicker">Compare with</span>
          <select value={compareTo} onChange={e => setCompareTo(e.target.value)}>
            <option value="">— nothing —</option>
            {months.filter(m => m !== month).map(m => <option key={m} value={m}>{monthLabel(m)}</option>)}
          </select>
        </label>
        <Tabs value={view} onChange={setView} options={[{ id: 'radar', label: 'Radar' }, { id: 'wheel', label: 'Wheel' }]} />
        <span className="spacer" />
        {!hasThisMonth && <button className="btn primary" onClick={startThisMonth}>Begin {monthLabel(thisMonth, { month: 'long' })} evaluation</button>}
        {evaluation && months.length > 1 && <button className="text-btn" onClick={() => removeMonth(month)}>Delete this evaluation</button>}
      </div>

      <div className="wheel-layout">
        <div className="chart-panel">
          {view === 'radar'
            ? <RadarChart scores={scores} compare={compareScores} onChange={evaluation ? setScore : null} selected={selected} onSelect={setSelected} />
            : <LifeWheel scores={scores} selected={selected} onSelect={setSelected} size={420} />}
          <div className="legend">
            <span><i className="sw sage" /> {monthLabel(month)} · Life Score {lifeScore(scores)?.toFixed(1) ?? '—'}</span>
            {compareScores && <span><i className="sw clay dashed" /> {monthLabel(compareTo)} · {lifeScore(compareScores)?.toFixed(1) ?? '—'}</span>}
          </div>
          {view === 'wheel' && <p className="muted small center">Tap a slice to open that area.</p>}
        </div>

        <div className="dim-list">
          {DIMENSIONS.map(d => {
            const v = scores[d.id];
            const rated = typeof v === 'number';
            const c = compareScores?.[d.id];
            const delta = rated && typeof c === 'number' ? v - c : null;
            return (
              <div key={d.id} className={`dim-row ${selected === d.id ? 'selected' : ''}`} onClick={() => setSelected(d.id)}>
                <div className="dim-top">
                  <span className="dim-name">{d.name}</span>
                  {delta !== null && delta !== 0 && <span className={`delta ${delta > 0 ? 'up' : 'down'}`}>{delta > 0 ? '+' : ''}{delta.toFixed(1)}</span>}
                  <span className="dim-score">{rated ? v : '—'}</span>
                </div>
                {rated ? (
                  <input type="range" min="1" max="10" step="0.5" value={v} disabled={!evaluation} onChange={e => setScore(d.id, Number(e.target.value))} aria-label={`${d.name} score`} style={{ '--p': ((v - 1) / 9) * 100 + '%' }} />
                ) : (
                  <button className="text-btn" disabled={!evaluation} onClick={e => { e.stopPropagation(); setScore(d.id, 5); setSelected(d.id); }}>Not yet evaluated · evaluate when ready</button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <Section kicker="Area in focus" title={dim.name} className="dim-detail">
        <div className="dim-detail-top">
          <span className="big-score">{typeof sel === 'number' ? sel : '—'}<small>/10</small></span>
          {typeof sel === 'number' && evaluation && <button className="text-btn" onClick={() => setScore(selected, null)}>Mark as not evaluated</button>}
        </div>
        <div className="grid-3">
          <Field label="Notes on this area" value={dimData.note} onChange={v => setDim('note', v)} placeholder="What is true here right now?" rows={3} />
          <Field label="What would a 10/10 look like?" value={dimData.ideal} onChange={v => setDim('ideal', v)} placeholder="Describe it as if it were already real…" rows={3} />
          <Field label="My goal for this area" value={dimData.goal} onChange={v => setDim('goal', v)} placeholder="One gentle, concrete step…" rows={3} />
        </div>
      </Section>

      {ins && (
        <Section kicker="Gentle insights" title="What my wheel is telling me">
          <dl className="insights">
            <div><dt>Strongest area</dt><dd>{ins.strongest.name} <span className="muted">· {ins.cur[ins.strongest.id]}</span></dd><p>A source of strength you can lean on.</p></div>
            <div><dt>Most room to grow</dt><dd>{ins.weakest.name} <span className="muted">· {ins.cur[ins.weakest.id]}</span></dd><p>Not a failure — simply where a little care could make the biggest difference.</p></div>
            <div><dt>Biggest improvement</dt><dd>{ins.improved ? <>{ins.improved.d.name} <span className="muted">· +{ins.improved.delta.toFixed(1)}</span></> : <span className="muted">Needs two monthly evaluations</span>}</dd><p>{ins.improved ? 'Notice what you did differently here.' : 'Return next month to see how things are moving.'}</p></div>
            <div><dt>Asking for attention</dt><dd>{ins.attention.name}</dd><p>Considering both its score and any recent change. What would one kind gesture toward this area look like?</p></div>
            {ins.unrated.length > 0 && <div><dt>Not yet explored</dt><dd>{ins.unrated.map(d => d.name).join(', ')}</dd><p>Evaluate whenever you feel ready. There is no rush.</p></div>}
          </dl>
        </Section>
      )}

      <Evolution months={months} selected={selected} />
    </div>
  );
}

function Evolution({ months, selected }) {
  const { state } = useStore();
  if (months.length < 2) {
    return (
      <Section kicker="Over time" title="My evolution">
        <Empty icon={History} title="Your story is just beginning">
          This is your first evaluation. Come back next month and choose “Begin evaluation” — your wheel will start to show how your life is moving.
        </Empty>
      </Section>
    );
  }
  const labels = months.map(m => monthLabel(m, { month: 'short' }));
  const dim = DIMENSIONS.find(d => d.id === selected);
  const series = [
    { id: 'life', label: 'Life Score', color: 'var(--forest)', bold: true, values: months.map(m => lifeScore(state.wheel.evaluations[m].scores)) },
    { id: selected, label: dim.name, color: 'var(--clay)', values: months.map(m => state.wheel.evaluations[m].scores[selected] ?? null) },
  ];
  return (
    <Section kicker="Over time" title="My evolution">
      <div className="legend">
        <span><i className="sw forest" /> Life Score</span>
        <span><i className="sw clay" /> {dim.name}</span>
      </div>
      <LineChart labels={labels} series={series.map(s => ({ ...s, values: s.values.map(v => (typeof v === 'number' ? Math.round(v * 10) / 10 : null)) }))} />
      <div className="table-wrap">
        <table className="history">
          <thead><tr><th>Area</th>{months.map(m => <th key={m}>{monthLabel(m, { month: 'short', year: '2-digit' })}</th>)}</tr></thead>
          <tbody>
            {DIMENSIONS.map(d => (
              <tr key={d.id} className={d.id === selected ? 'selected' : ''}>
                <td>{d.name}</td>
                {months.map(m => <td key={m}>{state.wheel.evaluations[m].scores[d.id] ?? '—'}</td>)}
              </tr>
            ))}
            <tr className="total"><td>Life Score</td>{months.map(m => <td key={m}>{lifeScore(state.wheel.evaluations[m].scores)?.toFixed(1) ?? '—'}</td>)}</tr>
          </tbody>
        </table>
      </div>
    </Section>
  );
}
