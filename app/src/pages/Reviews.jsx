import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { HEAVY_MOODS, MONTHLY_QUESTIONS, MOODS, WEEKLY_QUESTIONS } from '../data.js';
import { avg, dayLabel, evaluationMonths, isNum, lifeScore, monthKey, monthLabel, parseDay, shiftDay, shiftMonth, uid, useStore, weekDays, weekKey } from '../store.jsx';
import { AddRow, DeleteButton, Field, Scale, Section, Tag } from '../components/ui.jsx';

export function Weekly() {
  const { state, update } = useStore();
  const [wk, setWk] = useState(weekKey());
  const current = weekKey();
  const w = state.journal.weekly[wk] || { answers: {} };
  const set = fn => update(s => { const x = s.journal.weekly[wk] || (s.journal.weekly[wk] = { answers: {} }); fn(x); });
  const days = weekDays(parseDay(wk));
  const checks = state.journal.checkins.filter(c => days.includes(c.date));
  const habits = days.reduce((n, d) => n + (state.habits.log[d]?.length || 0), 0);
  const facts = [
    checks.length && `${checks.length} ${checks.length === 1 ? 'check-in' : 'check-ins'}`,
    isNum(avg(checks.map(c => c.energy).filter(isNum))) && `energía media ${avg(checks.map(c => c.energy).filter(isNum)).toFixed(1)}`,
    isNum(avg(checks.map(c => c.peace).filter(isNum))) && `paz media ${avg(checks.map(c => c.peace).filter(isNum)).toFixed(1)}`,
    habits && `${habits} ${habits === 1 ? 'práctica ikigai vivida' : 'prácticas ikigai vividas'}`,
  ].filter(Boolean);

  return (
    <>
      <div className="day-nav">
        <button className="icon-btn" onClick={() => setWk(shiftDay(wk, -7))} aria-label="Semana anterior"><ChevronLeft size={18} strokeWidth={1.4} /></button>
        <span className="day-title">Semana del {dayLabel(wk, { day: 'numeric', month: 'long' })}</span>
        <button className="icon-btn" onClick={() => setWk(shiftDay(wk, 7))} disabled={wk >= current} aria-label="Semana siguiente"><ChevronRight size={18} strokeWidth={1.4} /></button>
      </div>
      <p className="muted">Pensada para el domingo, con calma. {facts.length ? `Esta semana registraste: ${facts.join(', ')}.` : ''}</p>
      <Section kicker="Reflexión semanal" title="Mirar mi semana">
        <div className="grid-2">
          {WEEKLY_QUESTIONS.map(q => <Field key={q.id} label={q.q} value={w.answers[q.id]} onChange={v => set(x => { x.answers[q.id] = v; })} rows={2} serif />)}
        </div>
      </Section>
    </>
  );
}

export function Monthly() {
  const { state, update } = useStore();
  const [month, setMonth] = useState(monthKey());
  const r = state.journal.monthly[month] || { answers: {} };
  const set = fn => update(s => { const x = s.journal.monthly[month] || (s.journal.monthly[month] = { answers: {} }); fn(x); });
  const saved = Object.keys(state.journal.monthly).filter(k => k !== month).sort().reverse();

  return (
    <>
      <div className="day-nav">
        <button className="icon-btn" onClick={() => setMonth(shiftMonth(month, -1))} aria-label="Mes anterior"><ChevronLeft size={18} strokeWidth={1.4} /></button>
        <span className="day-title">{monthLabel(month)}</span>
        <button className="icon-btn" onClick={() => setMonth(shiftMonth(month, 1))} disabled={month >= monthKey()} aria-label="Mes siguiente"><ChevronRight size={18} strokeWidth={1.4} /></button>
      </div>

      <Summary month={month} />

      <Section kicker="La pregunta que me guía" title={state.profile.question}>
        <Scale value={r.enjoy} onChange={v => set(x => { x.enjoy = v; })} label="Cuánto disfruto mi vida" />
      </Section>
      <div className="grid-3">
        <Section title="¿Cómo estuvo mi paz interior?" className="compact-section"><Scale value={r.peace} onChange={v => set(x => { x.peace = v; })} label="Paz interior" /></Section>
        <Section title="¿Cuánta conexión espiritual sentí?" className="compact-section"><Scale value={r.spirit} onChange={v => set(x => { x.spirit = v; })} label="Conexión espiritual" /></Section>
        <Section title="¿Cuánta satisfacción con mi vida?" className="compact-section"><Scale value={r.satisfaction} onChange={v => set(x => { x.satisfaction = v; })} label="Satisfacción" /></Section>
      </div>

      <Section kicker="Mirar atrás" title="Preguntas del mes">
        <div className="grid-2">
          {MONTHLY_QUESTIONS.map(q => <Field key={q.id} label={q.q} value={r.answers[q.id]} onChange={v => set(x => { x.answers[q.id] = v; })} rows={2} serif />)}
        </div>
      </Section>

      <Section kicker="Solo para mí" title="Mis preguntas personales">
        <div className="grid-2">
          {state.journal.customQuestions.map((q, i) => (
            <div key={q.id} className="custom-q">
              <div className="custom-q-head">
                <input className="inline-input field-label" value={q.q} onChange={e => update(s => { s.journal.customQuestions[i].q = e.target.value; })} aria-label="Pregunta" />
                <Tag kind={q.tag} onAccept={() => update(s => { delete s.journal.customQuestions[i].tag; })} />
                <DeleteButton onClick={() => update(s => { s.journal.customQuestions.splice(i, 1); })} />
              </div>
              <Field value={r.answers[q.id]} onChange={v => set(x => { x.answers[q.id] = v; })} rows={2} serif />
            </div>
          ))}
        </div>
        <AddRow placeholder="Añade una pregunta propia" onAdd={q => update(s => { s.journal.customQuestions.push({ id: uid(), q }); })} />
      </Section>

      {saved.length > 0 && (
        <Section kicker="Archivo" title="Revisiones anteriores">
          <div className="archive">{saved.map(k => <button key={k} className="chip-btn" onClick={() => { setMonth(k); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>{monthLabel(k)}</button>)}</div>
        </Section>
      )}
    </>
  );
}

/** Built only from what was saved during the month. */
function Summary({ month }) {
  const { state } = useStore();
  const inMonth = k => k.startsWith(month);
  const lines = [];
  const checkins = state.journal.checkins.filter(c => inMonth(c.date));
  if (checkins.length) {
    const counts = {};
    checkins.forEach(c => (c.moods || []).forEach(m => { counts[m] = (counts[m] || 0) + 1; }));
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([id, n]) => `${MOODS.find(m => m.id === id)?.label.toLowerCase()} (${n})`);
    lines.push(`Hiciste check-in ${checkins.length} ${checkins.length === 1 ? 'día' : 'días'}${top.length ? `; lo que más sentiste: ${top.join(' y ')}` : ''}.`);
    const heavy = checkins.filter(c => (c.moods || []).some(m => HEAVY_MOODS.includes(m))).length;
    if (heavy) lines.push(`Hubo ${heavy} ${heavy === 1 ? 'día pesado' : 'días pesados'}. También forman parte del mes.`);
    for (const [k, label] of [['energy', 'energía'], ['peace', 'paz interior'], ['spirit', 'conexión espiritual']]) {
      const v = avg(checkins.map(c => c[k]).filter(isNum));
      if (isNum(v)) lines.push(`Tu ${label} media fue ${v.toFixed(1)}/10.`);
    }
  }
  const habitDays = Object.entries(state.habits.log).filter(([d, l]) => inMonth(d) && l.length).length;
  if (habitDays) lines.push(`Viviste alguna práctica ikigai ${habitDays} ${habitDays === 1 ? 'día' : 'días'}.`);
  const grat = Object.entries(state.spirit.gratitude).filter(([d, l]) => inMonth(d) && l.some(Boolean)).length;
  if (grat) lines.push(`Practicaste la gratitud ${grat} ${grat === 1 ? 'día' : 'días'}.`);
  const memories = state.life.memories.filter(m => m.date && inMonth(m.date)).length;
  if (memories) lines.push(`Guardaste ${memories} ${memories === 1 ? 'recuerdo' : 'recuerdos'}.`);
  const done = state.items.filter(i => i.status === 'done' && i.due && inMonth(i.due)).length;
  if (done) lines.push(`Cerraste ${done} ${done === 1 ? 'cosa con fecha' : 'cosas con fecha'} este mes.`);
  const months = evaluationMonths(state);
  if (months.includes(month)) {
    const ls = lifeScore(state.wheel.evaluations[month].scores);
    const prev = months[months.indexOf(month) - 1];
    if (isNum(ls)) lines.push(prev && isNum(lifeScore(state.wheel.evaluations[prev].scores))
      ? `Tu puntuación de vida: ${ls.toFixed(1)} (${ls >= lifeScore(state.wheel.evaluations[prev].scores) ? '+' : ''}${(ls - lifeScore(state.wheel.evaluations[prev].scores)).toFixed(1)}).`
      : `Tu puntuación de vida: ${ls.toFixed(1)}.`);
  }
  return (
    <Section kicker="Solo con lo que guardaste" title="Mi mes de un vistazo" className="summary-card">
      {lines.length ? <ul className="summary-lines">{lines.map((l, i) => <li key={i}>{l}</li>)}</ul>
        : <p className="muted">Todavía no hay registros de {monthLabel(month, { month: 'long' }).toLowerCase()}. El resumen se formará con lo que escribas; nada se inventa.</p>}
    </Section>
  );
}
