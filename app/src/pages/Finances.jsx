import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { monthKey, monthLabel, shiftMonth, uid, useStore } from '../store.jsx';
import { PairBars, Ring } from '../components/charts.jsx';
import { AddRow, DeleteButton, Empty, NumberInput, Progress, Section, Tag, fmtMoney } from '../components/ui.jsx';

export default function Finances() {
  const { state, update } = useStore();
  const fin = state.finances;
  const cur = fin.currency || '$';
  const [month, setMonth] = useState(monthKey());
  const m = fin.months[month] || { income: 0, expenses: 0 };
  const net = (m.income || 0) - (m.expenses || 0);
  const rate = m.income ? net / m.income : 0;
  const setMonthVal = (k, v) => update(s => { s.finances.months[month] = { ...(s.finances.months[month] || { income: 0, expenses: 0 }), [k]: v }; });

  const last6 = Array.from({ length: 6 }, (_, i) => shiftMonth(monthKey(), i - 5));
  const hasHistory = last6.some(k => fin.months[k]?.income || fin.months[k]?.expenses);

  const avgExpenses = (() => {
    const vals = Object.values(fin.months).map(x => x.expenses).filter(Boolean);
    return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
  })();
  const monthsCovered = avgExpenses ? fin.emergency.current / avgExpenses : 0;
  const emergencyP = fin.emergency.target ? fin.emergency.current / fin.emergency.target : 0;
  const fmt = v => fmtMoney(v, cur);

  return (
    <div className="page">
      <div className="row-gap currency-row">
        <label className="currency">
          Símbolo de moneda
          <input className="text-input" value={cur} maxLength={4} onChange={e => update(s => { s.finances.currency = e.target.value; })} />
        </label>
      </div>

      <Section kicker="Resumen del mes" title={monthLabel(month)}
        actions={
          <div className="row-gap">
            <button className="text-btn" onClick={() => setMonth(shiftMonth(month, -1))}>← Anterior</button>
            {month !== monthKey() && <button className="text-btn" onClick={() => setMonth(shiftMonth(month, 1))}>Siguiente →</button>}
          </div>
        }>
        <div className="money-grid four">
          <label className="money-field"><span className="kicker">Ingresos</span><NumberInput prefix={cur} value={m.income} onChange={v => setMonthVal('income', v)} aria-label="Ingresos del mes" /></label>
          <label className="money-field"><span className="kicker">Gastos</span><NumberInput prefix={cur} value={m.expenses} onChange={v => setMonthVal('expenses', v)} aria-label="Gastos del mes" /></label>
          <label className="money-field"><span className="kicker">Ahorré este mes</span><NumberInput prefix={cur} value={m.saved} onChange={v => setMonthVal('saved', v)} aria-label="Ahorro del mes" /></label>
          <div className="money-field">
            <span className="kicker">Para mi futuro</span>
            <span className={`money-big ${net < 0 ? 'neg' : ''}`}>{fmt(net)}</span>
            {m.income > 0 && <span className="muted small">{Math.round(rate * 100)}% de los ingresos</span>}
          </div>
        </div>
        {hasHistory ? (
          <>
            <div className="legend"><span><i className="sw forest" /> Ingresos</span><span><i className="sw clay" /> Gastos</span></div>
            <PairBars labels={last6.map(k => monthLabel(k, { month: 'short' }))} a={last6.map(k => fin.months[k]?.income || 0)} b={last6.map(k => fin.months[k]?.expenses || 0)} aLabel="Ingresos" bLabel="Gastos" format={fmt} />
          </>
        ) : <p className="empty-line">Añade los ingresos y gastos de este mes para ver aquí los últimos seis meses.</p>}
      </Section>

      <div className="grid-2">
        <Section kicker="Base" title="Ahorros e inversiones">
          <div className="money-grid two">
            <label className="money-field"><span className="kicker">Ahorros totales</span><NumberInput prefix={cur} value={fin.savings} onChange={v => update(s => { s.finances.savings = v; })} /></label>
            <label className="money-field"><span className="kicker">Inversiones</span><NumberInput prefix={cur} value={fin.investments} onChange={v => update(s => { s.finances.investments = v; })} /></label>
          </div>
          <p className="muted small">Total reservado: <strong>{fmt((fin.savings || 0) + (fin.investments || 0) + (fin.emergency.current || 0))}</strong> (ahorros, inversiones y fondo de emergencia)</p>
        </Section>

        <Section kicker="Seguridad" title="Fondo de emergencia">
          <div className="emergency">
            <Ring value={emergencyP} size={112}>
              <span className="ring-num">{fin.emergency.target ? Math.round(emergencyP * 100) + '%' : '—'}</span>
            </Ring>
            <div className="money-grid two">
              <label className="money-field"><span className="kicker">Actual</span><NumberInput prefix={cur} value={fin.emergency.current} onChange={v => update(s => { s.finances.emergency.current = v; })} /></label>
              <label className="money-field"><span className="kicker">Objetivo</span><NumberInput prefix={cur} value={fin.emergency.target} onChange={v => update(s => { s.finances.emergency.target = v; })} /></label>
            </div>
          </div>
          {avgExpenses > 0 && <p className="muted small"><ShieldCheck size={13} /> Cubre unos <strong>{monthsCovered.toFixed(1)} meses</strong> de tus gastos medios.</p>}
        </Section>
      </div>

      <Section kicker="Libertad financiera" title="Metas que me dan paz">
        <AddRow placeholder="Una meta financiera (p. ej., seis meses de calma)" onAdd={name => update(s => { s.finances.goals.push({ id: uid(), name, target: 0, current: 0, why: '' }); })} />
        {fin.goals.length === 0 ? (
          <Empty icon={ShieldCheck} title="Todavía no hay metas">¿Qué te haría sentir más libertad? Un colchón, un año sabático, un hogar, tiempo para un proyecto que amas…</Empty>
        ) : (
          <ul className="fin-goals">
            {fin.goals.map(g => {
              const p = g.target ? g.current / g.target : 0;
              const set = fn => update(s => fn(s.finances.goals.find(x => x.id === g.id)));
              return (
                <li key={g.id}>
                  <div className="fin-goal-head">
                    <input className="inline-input strong" value={g.name} onChange={e => set(x => { x.name = e.target.value; })} aria-label="Nombre de la meta" />
                    <Tag kind={g.tag} onAccept={() => set(x => { delete x.tag; })} />
                    <span className="muted">{g.target ? Math.round(p * 100) + '%' : ''}</span>
                    <DeleteButton onClick={() => update(s => { s.finances.goals = s.finances.goals.filter(x => x.id !== g.id); })} />
                  </div>
                  <Progress value={p} tone="forest" />
                  <div className="fin-goal-nums">
                    <NumberInput prefix={cur} value={g.current} onChange={v => set(x => { x.current = v; })} aria-label="Ahorrado hasta ahora" />
                    <span className="muted">de</span>
                    <NumberInput prefix={cur} value={g.target} onChange={v => set(x => { x.target = v; })} aria-label="Objetivo" />
                    <input className="inline-input why" value={g.why} placeholder="Por qué me importa…" onChange={e => set(x => { x.why = e.target.value; })} aria-label="Por qué importa" />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Section>
    </div>
  );
}
