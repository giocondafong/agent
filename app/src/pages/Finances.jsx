import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { monthKey, monthLabel, shiftMonth, uid, useStore } from '../store.jsx';
import { PairBars, Ring } from '../components/charts.jsx';
import { AddRow, DeleteButton, Empty, NumberInput, PageHeader, Progress, Section, fmtMoney } from '../components/ui.jsx';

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
      <PageHeader eyebrow="Finances & Freedom" title="Money as a source of peace" intro="Not about having more, but about feeling secure, free and aligned. Simple numbers, looked at calmly.">
        <label className="currency">
          Currency symbol
          <input className="text-input" value={cur} maxLength={4} onChange={e => update(s => { s.finances.currency = e.target.value; })} />
        </label>
      </PageHeader>

      <Section kicker="Monthly overview" title={monthLabel(month)}
        actions={
          <div className="row-gap">
            <button className="text-btn" onClick={() => setMonth(shiftMonth(month, -1))}>← Previous</button>
            {month !== monthKey() && <button className="text-btn" onClick={() => setMonth(shiftMonth(month, 1))}>Next →</button>}
          </div>
        }>
        <div className="money-grid">
          <label className="money-field"><span className="kicker">Income</span><NumberInput prefix={cur} value={m.income} onChange={v => setMonthVal('income', v)} aria-label="Monthly income" /></label>
          <label className="money-field"><span className="kicker">Expenses</span><NumberInput prefix={cur} value={m.expenses} onChange={v => setMonthVal('expenses', v)} aria-label="Monthly expenses" /></label>
          <div className="money-field">
            <span className="kicker">Left for my future</span>
            <span className={`money-big ${net < 0 ? 'neg' : ''}`}>{fmt(net)}</span>
            {m.income > 0 && <span className="muted small">{Math.round(rate * 100)}% of income</span>}
          </div>
        </div>
        {hasHistory ? (
          <>
            <div className="legend"><span><i className="sw forest" /> Income</span><span><i className="sw clay" /> Expenses</span></div>
            <PairBars labels={last6.map(k => monthLabel(k, { month: 'short' }))} a={last6.map(k => fin.months[k]?.income || 0)} b={last6.map(k => fin.months[k]?.expenses || 0)} aLabel="Income" bLabel="Expenses" format={fmt} />
          </>
        ) : <p className="empty-line">Add this month’s income and expenses to see the last six months here.</p>}
      </Section>

      <div className="grid-2">
        <Section kicker="Foundation" title="Savings & investments">
          <div className="money-grid two">
            <label className="money-field"><span className="kicker">Total savings</span><NumberInput prefix={cur} value={fin.savings} onChange={v => update(s => { s.finances.savings = v; })} /></label>
            <label className="money-field"><span className="kicker">Investments</span><NumberInput prefix={cur} value={fin.investments} onChange={v => update(s => { s.finances.investments = v; })} /></label>
          </div>
          <p className="muted small">Total set aside: <strong>{fmt((fin.savings || 0) + (fin.investments || 0) + (fin.emergency.current || 0))}</strong> (savings, investments and emergency fund)</p>
        </Section>

        <Section kicker="Security" title="Emergency fund">
          <div className="emergency">
            <Ring value={emergencyP} size={112}>
              <span className="ring-num">{fin.emergency.target ? Math.round(emergencyP * 100) + '%' : '—'}</span>
            </Ring>
            <div className="money-grid two">
              <label className="money-field"><span className="kicker">Current</span><NumberInput prefix={cur} value={fin.emergency.current} onChange={v => update(s => { s.finances.emergency.current = v; })} /></label>
              <label className="money-field"><span className="kicker">Target</span><NumberInput prefix={cur} value={fin.emergency.target} onChange={v => update(s => { s.finances.emergency.target = v; })} /></label>
            </div>
          </div>
          {avgExpenses > 0 && <p className="muted small"><ShieldCheck size={13} /> Covers about <strong>{monthsCovered.toFixed(1)} months</strong> of your average expenses.</p>}
        </Section>
      </div>

      <Section kicker="Financial freedom" title="Goals that buy me peace">
        <AddRow placeholder="A financial goal (e.g. Six months of calm)" onAdd={name => update(s => { s.finances.goals.push({ id: uid(), name, target: 0, current: 0, why: '' }); })} />
        {fin.goals.length === 0 ? (
          <Empty icon={ShieldCheck} title="No goals yet">What would make you feel more free? A cushion, a sabbatical, a home, time for a project you love…</Empty>
        ) : (
          <ul className="fin-goals">
            {fin.goals.map(g => {
              const p = g.target ? g.current / g.target : 0;
              const set = fn => update(s => fn(s.finances.goals.find(x => x.id === g.id)));
              return (
                <li key={g.id}>
                  <div className="fin-goal-head">
                    <input className="inline-input strong" value={g.name} onChange={e => set(x => { x.name = e.target.value; })} aria-label="Goal name" />
                    <span className="muted">{g.target ? Math.round(p * 100) + '%' : ''}</span>
                    <DeleteButton onClick={() => update(s => { s.finances.goals = s.finances.goals.filter(x => x.id !== g.id); })} />
                  </div>
                  <Progress value={p} tone="forest" />
                  <div className="fin-goal-nums">
                    <NumberInput prefix={cur} value={g.current} onChange={v => set(x => { x.current = v; })} aria-label="Saved so far" />
                    <span className="muted">of</span>
                    <NumberInput prefix={cur} value={g.target} onChange={v => set(x => { x.target = v; })} aria-label="Target" />
                    <input className="inline-input why" value={g.why} placeholder="Why this matters to me…" onChange={e => set(x => { x.why = e.target.value; })} aria-label="Why it matters" />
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
