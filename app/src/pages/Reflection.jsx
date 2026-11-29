import { useState } from 'react';
import { MOODS, REFLECTION_QUESTIONS, HABITS, DIMENSIONS } from '../data.js';
import { evaluationMonths, lifeScore, monthKey, monthLabel, shiftMonth, uid, useStore } from '../store.jsx';
import { AddRow, DeleteButton, Field, PageHeader, Scale, Section, Tag } from '../components/ui.jsx';

export default function Reflection() {
  const { state, update } = useStore();
  const [month, setMonth] = useState(monthKey());
  const r = state.reflections[month] || { answers: {} };
  const set = (fn) => update(s => { const x = s.reflections[month] || (s.reflections[month] = { answers: {} }); fn(x); });
  const saved = Object.keys(state.reflections).filter(k => k !== month).sort().reverse();

  return (
    <div className="page">
      <PageHeader eyebrow="Monthly Reflection" title={monthLabel(month)} intro="Haz una pausa, mira atrás con amabilidad y elige qué llevar contigo.">
        <div className="row-gap">
          <button className="text-btn" onClick={() => setMonth(shiftMonth(month, -1))}>← Mes anterior</button>
          {month !== monthKey() && <button className="text-btn" onClick={() => setMonth(shiftMonth(month, 1))}>Mes siguiente →</button>}
        </div>
      </PageHeader>

      <Summary month={month} />

      <Section kicker="La pregunta que me guía" title={state.profile.question}>
        <Scale value={r.enjoy} onChange={v => set(x => { x.enjoy = v; })} label="Cuánto estoy disfrutando mi vida" />
      </Section>

      <div className="grid-2">
        <Section title="¿Cómo estuvo mi paz interior? (1–10)" className="compact-section">
          <Scale value={r.peace} onChange={v => set(x => { x.peace = v; })} label="Paz interior" />
        </Section>
        <Section title="¿Cuánta conexión espiritual sentí? (1–10)" className="compact-section">
          <Scale value={r.spirit} onChange={v => set(x => { x.spirit = v; })} label="Conexión espiritual" />
        </Section>
      </div>

      <Section kicker="Mirar atrás" title="Preguntas para este mes">
        <div className="grid-2">
          {REFLECTION_QUESTIONS.map(q => (
            <Field key={q.id} label={q.q} value={r.answers[q.id]} onChange={v => set(x => { x.answers[q.id] = v; })} rows={3} serif />
          ))}
        </div>
      </Section>

      <Section kicker="Solo para mí" title="Mis preguntas personales">
        {state.reflectionQuestions.length === 0 && <p className="empty-line">Añade las preguntas que de verdad te ayudan a ver tu mes con claridad.</p>}
        <div className="grid-2">
          {state.reflectionQuestions.map((q, i) => (
            <div key={q.id} className="custom-q">
              <div className="custom-q-head">
                <input className="inline-input field-label" value={q.q} onChange={e => update(s => { s.reflectionQuestions[i].q = e.target.value; })} aria-label="Pregunta" />
                <Tag kind={q.tag} onAccept={() => update(s => { delete s.reflectionQuestions[i].tag; })} />
                <DeleteButton onClick={() => update(s => { s.reflectionQuestions.splice(i, 1); })} />
              </div>
              <Field value={r.answers[q.id]} onChange={v => set(x => { x.answers[q.id] = v; })} rows={3} serif />
            </div>
          ))}
        </div>
        <AddRow placeholder="Añade una pregunta propia" onAdd={q => update(s => { s.reflectionQuestions.push({ id: uid(), q }); })} />
      </Section>

      {saved.length > 0 && (
        <Section kicker="Archivo" title="Reflexiones anteriores">
          <div className="archive">
            {saved.map(k => <button key={k} className="chip-btn" onClick={() => { setMonth(k); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>{monthLabel(k)}</button>)}
          </div>
        </Section>
      )}
    </div>
  );
}

/** Builds a gentle written summary from everything saved during the month. */
function Summary({ month }) {
  const { state } = useStore();
  const inMonth = k => k.startsWith(month);
  const r = state.reflections[month];
  const lines = [];

  const checkins = state.checkins.filter(c => inMonth(c.date));
  if (checkins.length) {
    const counts = {};
    checkins.forEach(c => { if (c.mood) counts[c.mood] = (counts[c.mood] || 0) + 1; });
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([id, n]) => `${MOODS.find(m => m.id === id).label.toLowerCase()} (${n})`);
    lines.push(`Hiciste check-in ${checkins.length} ${checkins.length === 1 ? 'día' : 'días'}${top.length ? `; lo que más sentiste fue: ${top.join(' y ')}` : ''}.`);
  }

  const habitDays = Object.entries(state.habits.log).filter(([d, l]) => inMonth(d) && l.length);
  if (habitDays.length) {
    const freq = {};
    habitDays.forEach(([, l]) => l.forEach(id => { freq[id] = (freq[id] || 0) + 1; }));
    const fav = Object.entries(freq).sort((a, b) => b[1] - a[1])[0];
    lines.push(`Volviste a tus prácticas ikigai ${habitDays.length} ${habitDays.length === 1 ? 'día' : 'días'}; la más frecuente fue «${HABITS.find(h => h.id === fav[0]).title.toLowerCase()}».`);
  }

  const gratDays = Object.entries(state.spirit.gratitude).filter(([d, l]) => inMonth(d) && l.some(Boolean)).length;
  const journal = state.spirit.entries.filter(e => inMonth(e.date)).length;
  if (gratDays || journal) {
    lines.push([gratDays && `Practicaste la gratitud ${gratDays} ${gratDays === 1 ? 'día' : 'días'}`, journal && `escribiste ${journal} ${journal === 1 ? 'entrada' : 'entradas'} en tu diario`].filter(Boolean).join(' y ') + '.');
  }

  const moments = state.moai.people.flatMap(p => p.interactions.filter(i => inMonth(i.date)).map(() => p.name));
  if (moments.length) lines.push(`Registraste ${moments.length} ${moments.length === 1 ? 'momento significativo' : 'momentos significativos'} con ${[...new Set(moments)].length} ${[...new Set(moments)].length === 1 ? 'persona' : 'personas'} de tu moai.`);

  const months = evaluationMonths(state);
  if (months.includes(month)) {
    const cur = state.wheel.evaluations[month].scores;
    const prevKey = months[months.indexOf(month) - 1];
    const ls = lifeScore(cur);
    if (prevKey) {
      const prev = state.wheel.evaluations[prevKey].scores;
      const d = ls - lifeScore(prev);
      const moved = DIMENSIONS.filter(x => typeof cur[x.id] === 'number' && typeof prev[x.id] === 'number' && cur[x.id] > prev[x.id]).map(x => x.name);
      lines.push(`Tu puntuación de vida es ${ls.toFixed(1)} (${d >= 0 ? '+' : ''}${d.toFixed(1)} desde ${monthLabel(prevKey, { month: 'long' }).toLowerCase()})${moved.length ? `, con crecimiento en ${moved.slice(0, 3).join(', ')}` : ''}.`);
    } else if (ls) lines.push(`Tu puntuación de vida este mes es ${ls.toFixed(1)}.`);
  }

  const fin = state.finances.months[month];
  if (fin?.income) lines.push(`Reservaste el ${Math.round(((fin.income - fin.expenses) / fin.income) * 100)}% de tus ingresos para tu futuro.`);

  if (r) {
    if (r.answers?.proud) lines.push(`Te enorgullece: «${r.answers.proud.trim()}»`);
    if (r.answers?.meaningful) lines.push(`Tu momento con más sentido: «${r.answers.meaningful.trim()}»`);
    if (r.answers?.more) lines.push(`El mes que viene quieres más de: «${r.answers.more.trim()}»`);
    const scores = [r.enjoy && `disfrute de la vida ${r.enjoy}/10`, r.peace && `paz interior ${r.peace}/10`, r.spirit && `conexión espiritual ${r.spirit}/10`].filter(Boolean);
    if (scores.length) lines.push(`Valoraste: ${scores.join(', ')}.`);
  }

  return (
    <Section kicker="Generado a partir de lo que guardaste" title="Mi mes de un vistazo" className="summary-card">
      {lines.length ? <ul className="summary-lines">{lines.map((l, i) => <li key={i}>{l}</li>)}</ul>
        : <p className="muted">A medida que hagas check-in, escribas en tu diario, practiques y reflexiones durante {monthLabel(month, { month: 'long' }).toLowerCase()}, aquí se irá formando el resumen de tu mes.</p>}
    </Section>
  );
}
