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
    if (!confirm(`¿Eliminar la evaluación de ${monthLabel(m).toLowerCase()}?`)) return;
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
      <PageHeader eyebrow="Mi rueda de la vida" title="Diez áreas, una vida" intro="Una fotografía, no una nota. Cada puntuación solo muestra hacia dónde fluye tu energía y hacia dónde le gustaría ir. Arrastra un punto del gráfico o usa los deslizadores para ajustarla." />

      <div className="toolbar">
        <label className="select-wrap">
          <span className="kicker">Evaluación</span>
          <select value={month} onChange={e => setMonth(e.target.value)}>
            {months.map(m => <option key={m} value={m}>{monthLabel(m)}</option>)}
            {!months.includes(month) && <option value={month}>{monthLabel(month)}</option>}
          </select>
        </label>
        <label className="select-wrap">
          <span className="kicker">Comparar con</span>
          <select value={compareTo} onChange={e => setCompareTo(e.target.value)}>
            <option value="">— nada —</option>
            {months.filter(m => m !== month).map(m => <option key={m} value={m}>{monthLabel(m)}</option>)}
          </select>
        </label>
        <Tabs value={view} onChange={setView} options={[{ id: 'radar', label: 'Radar' }, { id: 'wheel', label: 'Rueda' }]} />
        <span className="spacer" />
        {!hasThisMonth && <button className="btn primary" onClick={startThisMonth}>Empezar la evaluación de {monthLabel(thisMonth, { month: 'long' }).toLowerCase()}</button>}
        {evaluation && months.length > 1 && <button className="text-btn" onClick={() => removeMonth(month)}>Eliminar esta evaluación</button>}
      </div>

      <div className="wheel-layout">
        <div className="chart-panel">
          {view === 'radar'
            ? <RadarChart scores={scores} compare={compareScores} onChange={evaluation ? setScore : null} selected={selected} onSelect={setSelected} />
            : <LifeWheel scores={scores} selected={selected} onSelect={setSelected} size={420} />}
          <div className="legend">
            <span><i className="sw sage" /> {monthLabel(month)} · Puntuación {lifeScore(scores)?.toFixed(1) ?? '—'}</span>
            {compareScores && <span><i className="sw clay dashed" /> {monthLabel(compareTo)} · {lifeScore(compareScores)?.toFixed(1) ?? '—'}</span>}
          </div>
          {view === 'wheel' && <p className="muted small center">Toca una porción para abrir esa área.</p>}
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
                  <input type="range" min="1" max="10" step="0.5" value={v} disabled={!evaluation} onChange={e => setScore(d.id, Number(e.target.value))} aria-label={`Puntuación de ${d.name}`} style={{ '--p': ((v - 1) / 9) * 100 + '%' }} />
                ) : (
                  <button className="text-btn" disabled={!evaluation} onClick={e => { e.stopPropagation(); setScore(d.id, 5); setSelected(d.id); }}>Sin evaluar · evalúala cuando quieras</button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <Section kicker="Área en foco" title={dim.name} className="dim-detail">
        <div className="dim-detail-top">
          <span className="big-score">{typeof sel === 'number' ? sel : '—'}<small>/10</small></span>
          {typeof sel === 'number' && evaluation && <button className="text-btn" onClick={() => setScore(selected, null)}>Marcar como sin evaluar</button>}
        </div>
        <div className="grid-3">
          <Field label="Notas sobre esta área" value={dimData.note} onChange={v => setDim('note', v)} placeholder="¿Qué es verdad aquí ahora mismo?" rows={3} />
          <Field label="¿Cómo sería un 10/10?" value={dimData.ideal} onChange={v => setDim('ideal', v)} placeholder="Descríbelo como si ya fuera real…" rows={3} />
          <Field label="Mi meta para esta área" value={dimData.goal} onChange={v => setDim('goal', v)} placeholder="Un paso amable y concreto…" rows={3} />
        </div>
      </Section>

      {ins && (
        <Section kicker="Observaciones amables" title="Lo que me dice mi rueda">
          <dl className="insights">
            <div><dt>Área más fuerte</dt><dd>{ins.strongest.name} <span className="muted">· {ins.cur[ins.strongest.id]}</span></dd><p>Una fuente de fuerza en la que apoyarte.</p></div>
            <div><dt>Más margen para crecer</dt><dd>{ins.weakest.name} <span className="muted">· {ins.cur[ins.weakest.id]}</span></dd><p>No es un fracaso: simplemente es donde un poco de cuidado puede marcar la mayor diferencia.</p></div>
            <div><dt>Mayor mejora</dt><dd>{ins.improved ? <>{ins.improved.d.name} <span className="muted">· +{ins.improved.delta.toFixed(1)}</span></> : <span className="muted">Necesita dos evaluaciones mensuales</span>}</dd><p>{ins.improved ? 'Fíjate en qué hiciste distinto aquí.' : 'Vuelve el mes que viene para ver cómo se mueven las cosas.'}</p></div>
            <div><dt>Pide atención</dt><dd>{ins.attention.name}</dd><p>Teniendo en cuenta su puntuación y los cambios recientes. ¿Cómo sería un gesto amable hacia esta área?</p></div>
            {ins.unrated.length > 0 && <div><dt>Sin explorar todavía</dt><dd>{ins.unrated.map(d => d.name).join(', ')}</dd><p>Evalúala cuando lo sientas. No hay prisa.</p></div>}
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
      <Section kicker="En el tiempo" title="Mi evolución">
        <Empty icon={History} title="Tu historia acaba de empezar">
          Esta es tu primera evaluación. Vuelve el mes que viene y pulsa «Empezar la evaluación»: tu rueda empezará a mostrar cómo se mueve tu vida.
        </Empty>
      </Section>
    );
  }
  const labels = months.map(m => monthLabel(m, { month: 'short' }));
  const dim = DIMENSIONS.find(d => d.id === selected);
  const series = [
    { id: 'life', label: 'Puntuación de vida', color: 'var(--forest)', bold: true, values: months.map(m => lifeScore(state.wheel.evaluations[m].scores)) },
    { id: selected, label: dim.name, color: 'var(--clay)', values: months.map(m => state.wheel.evaluations[m].scores[selected] ?? null) },
  ];
  return (
    <Section kicker="En el tiempo" title="Mi evolución">
      <div className="legend">
        <span><i className="sw forest" /> Puntuación de vida</span>
        <span><i className="sw clay" /> {dim.name}</span>
      </div>
      <LineChart labels={labels} series={series.map(s => ({ ...s, values: s.values.map(v => (typeof v === 'number' ? Math.round(v * 10) / 10 : null)) }))} />
      <div className="table-wrap">
        <table className="history">
          <thead><tr><th>Área</th>{months.map(m => <th key={m}>{monthLabel(m, { month: 'short', year: '2-digit' })}</th>)}</tr></thead>
          <tbody>
            {DIMENSIONS.map(d => (
              <tr key={d.id} className={d.id === selected ? 'selected' : ''}>
                <td>{d.name}</td>
                {months.map(m => <td key={m}>{state.wheel.evaluations[m].scores[d.id] ?? '—'}</td>)}
              </tr>
            ))}
            <tr className="total"><td>Puntuación de vida</td>{months.map(m => <td key={m}>{lifeScore(state.wheel.evaluations[m].scores)?.toFixed(1) ?? '—'}</td>)}</tr>
          </tbody>
        </table>
      </div>
    </Section>
  );
}
