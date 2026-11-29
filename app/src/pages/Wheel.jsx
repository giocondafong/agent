import { useState } from 'react';
import { History } from 'lucide-react';
import { DIMENSIONS, DIM_FIELDS } from '../data.js';
import { evaluationMonths, isNum, lifeScore, monthKey, monthLabel, useStore, wheelInsights } from '../store.jsx';
import { LifeWheel, LineChart, RadarChart } from '../components/charts.jsx';
import { Empty, Field, Section, Tabs } from '../components/ui.jsx';

export default function Wheel() {
  const { state, update } = useStore();
  const months = evaluationMonths(state);
  const thisMonth = monthKey();
  const [month, setMonth] = useState(months.includes(thisMonth) ? thisMonth : months[months.length - 1] || thisMonth);
  const [view, setView] = useState('radar');
  const [measure, setMeasure] = useState('scores'); // scores = satisfaction, importance
  const [compareTo, setCompareTo] = useState('');
  const [selected, setSelected] = useState('health');

  const evaluation = state.wheel.evaluations[month];
  const values = evaluation?.[measure] || {};
  const compareValues = compareTo ? state.wheel.evaluations[compareTo]?.[measure] : measure === 'importance' ? evaluation?.scores : null;
  const ins = wheelInsights(state);
  const hasThisMonth = months.includes(thisMonth);

  const setValue = (id, v) => update(s => {
    const ev = s.wheel.evaluations[month] || (s.wheel.evaluations[month] = { scores: {} });
    ev[measure] = ev[measure] || {};
    ev[measure][id] = v;
    ev.savedAt = new Date().toISOString();
  });

  const startThisMonth = () => {
    const last = months[months.length - 1];
    update(s => {
      const prev = last ? s.wheel.evaluations[last] : null;
      s.wheel.evaluations[thisMonth] = { scores: { ...(prev?.scores || {}) }, importance: { ...(prev?.importance || {}) }, savedAt: new Date().toISOString() };
    });
    setMonth(thisMonth);
  };

  const dim = DIMENSIONS.find(d => d.id === selected);
  const dimData = state.wheel.dims[selected] || {};
  const sel = evaluation?.scores?.[selected];
  const selImp = evaluation?.importance?.[selected];

  return (
    <>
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
        <Tabs value={measure} onChange={setMeasure} options={[{ id: 'scores', label: 'Satisfacción' }, { id: 'importance', label: 'Importancia' }]} />
        <Tabs value={view} onChange={setView} options={[{ id: 'radar', label: 'Radar' }, { id: 'wheel', label: 'Rueda' }]} />
        <span className="spacer" />
        {!hasThisMonth && <button className="btn primary" onClick={startThisMonth}>Empezar la evaluación de {monthLabel(thisMonth, { month: 'long' }).toLowerCase()}</button>}
      </div>
      {measure === 'importance' && (
        <p className="muted small mode-note">¿Cuánto importa cada área para ti <em>en esta etapa</em>? Una puntuación baja en un área poco prioritaria ahora no necesita acción. La línea discontinua muestra tu satisfacción.</p>
      )}

      {!evaluation && months.length === 0 ? (
        <Empty title="Tu primera evaluación">Pulsa «Empezar la evaluación» y puntúa cada área del 1 al 10. No es una nota: es una fotografía de hoy.</Empty>
      ) : (
        <div className="wheel-layout">
          <div className="chart-panel">
            {view === 'radar'
              ? <RadarChart scores={values} compare={compareValues} onChange={evaluation ? setValue : null} selected={selected} onSelect={setSelected} />
              : <LifeWheel scores={values} selected={selected} onSelect={setSelected} size={420} />}
            <div className="legend">
              <span><i className="sw sage" /> {measure === 'scores' ? 'Satisfacción' : 'Importancia'} · {monthLabel(month)}{measure === 'scores' && ` · ${lifeScore(values)?.toFixed(1) ?? '—'}`}</span>
              {compareValues && <span><i className="sw clay dashed" /> {compareTo ? monthLabel(compareTo) : 'Satisfacción'}</span>}
            </div>
          </div>

          <div className="dim-list">
            {DIMENSIONS.map(d => {
              const v = values[d.id];
              const rated = isNum(v);
              const c = compareValues?.[d.id];
              const delta = rated && isNum(c) && compareTo ? v - c : null;
              return (
                <div key={d.id} className={`dim-row ${selected === d.id ? 'selected' : ''}`} onClick={() => setSelected(d.id)}>
                  <div className="dim-top">
                    <span className="dim-name">{d.name}</span>
                    {delta !== null && delta !== 0 && <span className={`delta ${delta > 0 ? 'up' : 'down'}`}>{delta > 0 ? '+' : ''}{delta.toFixed(1)}</span>}
                    <span className="dim-score">{rated ? v : '—'}</span>
                  </div>
                  {rated ? (
                    <input type="range" min="1" max="10" step="0.5" value={v} disabled={!evaluation} onChange={e => setValue(d.id, Number(e.target.value))} aria-label={`${d.name}`} style={{ '--p': ((v - 1) / 9) * 100 + '%' }} />
                  ) : (
                    <button className="text-btn" disabled={!evaluation} onClick={e => { e.stopPropagation(); setValue(d.id, 5); setSelected(d.id); }}>Sin evaluar · evalúala cuando quieras</button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <Section kicker="Área en foco" title={dim.name} className="dim-detail">
        <div className="dim-detail-top">
          <span className="big-score">{isNum(sel) ? sel : '—'}<small>/10</small></span>
          <span className="muted small">satisfacción{isNum(selImp) ? ` · importancia ${selImp}/10` : ''}</span>
          {isNum(sel) && evaluation && <button className="text-btn" onClick={() => update(s => { s.wheel.evaluations[month].scores[selected] = null; })}>Marcar como sin evaluar</button>}
        </div>
        <div className="grid-2">
          {DIM_FIELDS.map(f => (
            <Field key={f.id} label={f.label} value={dimData[f.id]} onChange={v => update(s => { (s.wheel.dims[selected] = s.wheel.dims[selected] || {})[f.id] = v; })} rows={2} />
          ))}
        </div>
        <DimHistory id={selected} />
      </Section>

      {ins && (
        <Section kicker="Observaciones amables" title="Lo que me dice mi rueda">
          <dl className="insights">
            <div><dt>Áreas en plenitud</dt><dd>{ins.thriving.length ? ins.thriving.map(d => d.short).join(' · ') : ins.strongest.name}</dd><p>Fuentes de fuerza en las que apoyarte.</p></div>
            <div><dt>Pide atención</dt><dd>{ins.attention[0].name}</dd><p>Según su puntuación{Object.keys(ins.imp).length ? ', lo que importa para ti' : ''} y los cambios recientes. No es un fracaso.</p></div>
            <div><dt>Descuidadas</dt><dd>{ins.neglected.length ? ins.neglected.map(d => d.short).join(' · ') : <span className="muted">Ninguna</span>}</dd><p>Áreas que te importan mucho más de lo que reciben. {Object.keys(ins.imp).length ? '' : 'Puntúa la importancia para verlo.'}</p></div>
            <div><dt>Mayor mejora</dt><dd>{ins.improved ? <>{ins.improved.d.name} <span className="muted">+{ins.improved.delta.toFixed(1)}</span></> : <span className="muted">Necesita dos meses</span>}</dd><p>{ins.improved ? '¿Qué hiciste distinto aquí?' : 'Vuelve el mes que viene.'}</p></div>
            {ins.unrated.length > 0 && <div><dt>Sin evaluar todavía</dt><dd>{ins.unrated.map(d => d.name).join(', ')}</dd><p>Cuando lo sientas. No cuenta como cero.</p></div>}
          </dl>
        </Section>
      )}

      <Evolution months={months} selected={selected} />
    </>
  );
}

function DimHistory({ id }) {
  const { state } = useStore();
  const months = evaluationMonths(state).filter(m => isNum(state.wheel.evaluations[m].scores?.[id]));
  if (months.length < 2) return <p className="muted small">La evolución de esta área aparecerá cuando tengas al menos dos evaluaciones.</p>;
  return (
    <div className="mini-history">
      {months.map(m => <span key={m}><small>{monthLabel(m, { month: 'short' })}</small>{state.wheel.evaluations[m].scores[id]}</span>)}
    </div>
  );
}

function Evolution({ months, selected }) {
  const { state } = useStore();
  if (months.length < 2) {
    return (
      <Section kicker="En el tiempo" title="Mi evolución">
        <Empty icon={History} title="Tu historia acaba de empezar">Vuelve el mes que viene y pulsa «Empezar la evaluación»: tu rueda empezará a mostrar cómo se mueve tu vida.</Empty>
      </Section>
    );
  }
  const labels = months.map(m => monthLabel(m, { month: 'short' }));
  const dim = DIMENSIONS.find(d => d.id === selected);
  const r = v => (isNum(v) ? Math.round(v * 10) / 10 : null);
  const series = [
    { id: 'life', label: 'Puntuación de vida', color: 'var(--forest)', bold: true, values: months.map(m => r(lifeScore(state.wheel.evaluations[m].scores))) },
    { id: selected, label: dim.name, color: 'var(--clay)', values: months.map(m => r(state.wheel.evaluations[m].scores?.[selected])) },
  ];
  return (
    <Section kicker="En el tiempo" title="Mi evolución">
      <div className="legend"><span><i className="sw forest" /> Puntuación de vida</span><span><i className="sw clay" /> {dim.name}</span></div>
      <LineChart labels={labels} series={series} />
      <div className="table-wrap">
        <table className="history">
          <thead><tr><th>Área</th>{months.map(m => <th key={m}>{monthLabel(m, { month: 'short', year: '2-digit' })}</th>)}</tr></thead>
          <tbody>
            {DIMENSIONS.map(d => (
              <tr key={d.id} className={d.id === selected ? 'selected' : ''}>
                <td>{d.name}</td>
                {months.map(m => <td key={m}>{state.wheel.evaluations[m].scores?.[d.id] ?? '—'}</td>)}
              </tr>
            ))}
            <tr className="total"><td>Puntuación de vida</td>{months.map(m => <td key={m}>{lifeScore(state.wheel.evaluations[m].scores)?.toFixed(1) ?? '—'}</td>)}</tr>
          </tbody>
        </table>
      </div>
    </Section>
  );
}
