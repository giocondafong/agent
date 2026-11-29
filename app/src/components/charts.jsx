import { useRef, useState } from 'react';
import { DIMENSIONS } from '../data.js';

const TAU = Math.PI * 2;
const angle = i => -Math.PI / 2 + (i / DIMENSIONS.length) * TAU;
const polar = (cx, cy, r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];

/**
 * Radar chart of the 10 dimensions.
 * `onChange(id, score)` makes the points draggable along their axis (0.5 steps).
 */
export function RadarChart({ scores, compare, onChange, selected, onSelect, size = 420, compact = false }) {
  const svgRef = useRef();
  const [drag, setDrag] = useState(null);
  const pad = compact ? 34 : 70;
  const cx = size / 2, cy = size / 2, R = size / 2 - pad;
  const r = v => (Math.max(0, Math.min(10, v)) / 10) * R;

  const pts = sc => DIMENSIONS.map((d, i) => polar(cx, cy, r(typeof sc?.[d.id] === 'number' ? sc[d.id] : 0), angle(i)));
  const path = sc => pts(sc).map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('') + 'Z';

  const pointerToScore = (e, i) => {
    const svg = svgRef.current;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    const loc = pt.matrixTransform(svg.getScreenCTM().inverse());
    const a = angle(i);
    const proj = (loc.x - cx) * Math.cos(a) + (loc.y - cy) * Math.sin(a);
    return Math.max(1, Math.min(10, Math.round((proj / R) * 10 * 2) / 2));
  };

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${size} ${size}`}
      className={`radar ${drag !== null ? 'dragging' : ''}`}
      role="img"
      aria-label="Gráfico de radar de la rueda de la vida"
      onPointerMove={e => { if (drag !== null && onChange) onChange(DIMENSIONS[drag].id, pointerToScore(e, drag)); }}
      onPointerUp={() => setDrag(null)}
      onPointerLeave={() => setDrag(null)}
    >
      {[2, 4, 6, 8, 10].map(v => (
        <polygon key={v} className="radar-ring" points={DIMENSIONS.map((_, i) => polar(cx, cy, r(v), angle(i)).join(',')).join(' ')} />
      ))}
      {DIMENSIONS.map((d, i) => {
        const [x, y] = polar(cx, cy, R, angle(i));
        return <line key={d.id} className="radar-axis" x1={cx} y1={cy} x2={x} y2={y} />;
      })}
      {compare && <path className="radar-compare" d={path(compare)} />}
      <path className="radar-shape" d={path(scores)} />
      {DIMENSIONS.map((d, i) => {
        const v = scores?.[d.id];
        const rated = typeof v === 'number';
        const [x, y] = polar(cx, cy, r(rated ? v : 0), angle(i));
        const [lx, ly] = polar(cx, cy, R + (compact ? 16 : 26), angle(i));
        const anchor = Math.abs(lx - cx) < 8 ? 'middle' : lx > cx ? 'start' : 'end';
        return (
          <g key={d.id} className={`radar-node ${selected === d.id ? 'selected' : ''}`} onClick={() => onSelect?.(d.id)}>
            {!compact && (
              <text x={lx} y={ly} textAnchor={anchor} dominantBaseline="middle" className="radar-label">
                {d.short}
                <tspan className="radar-value" dx="5">{rated ? v : '—'}</tspan>
              </text>
            )}
            {rated && (
              <>
                {onChange && (
                  <circle cx={x} cy={y} r="14" className="radar-hit"
                    onPointerDown={e => { e.preventDefault(); e.currentTarget.ownerSVGElement.setPointerCapture?.(e.pointerId); setDrag(i); onSelect?.(d.id); }} />
                )}
                <circle cx={x} cy={y} r={compact ? 2.5 : 4} className="radar-dot" />
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}

/** Classic segmented Wheel of Life: each slice is filled to its score. */
export function LifeWheel({ scores, selected, onSelect, size = 360 }) {
  const cx = size / 2, cy = size / 2, R = size / 2 - 8, inner = 18;
  const n = DIMENSIONS.length;
  const slice = (r0, r1, a0, a1) => {
    const [x0, y0] = polar(cx, cy, r1, a0), [x1, y1] = polar(cx, cy, r1, a1);
    const [x2, y2] = polar(cx, cy, r0, a1), [x3, y3] = polar(cx, cy, r0, a0);
    return `M${x0},${y0} A${r1},${r1} 0 0 1 ${x1},${y1} L${x2},${y2} A${r0},${r0} 0 0 0 ${x3},${y3}Z`;
  };
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="life-wheel" role="img" aria-label="Rueda de la vida circular">
      {DIMENSIONS.map((d, i) => {
        const a0 = -Math.PI / 2 + (i / n) * TAU + 0.012, a1 = -Math.PI / 2 + ((i + 1) / n) * TAU - 0.012;
        const v = scores?.[d.id];
        const rated = typeof v === 'number';
        const rf = inner + ((R - inner) * (rated ? v : 0)) / 10;
        const mid = (a0 + a1) / 2;
        const [tx, ty] = polar(cx, cy, R * 0.8, mid);
        return (
          <g key={d.id} className={`wheel-slice ${selected === d.id ? 'selected' : ''}`} onClick={() => onSelect?.(d.id)}>
            <title>{`${d.name}: ${rated ? v + '/10' : 'sin evaluar todavía'}`}</title>
            <path d={slice(inner, R, a0, a1)} className="wheel-bg" />
            {rated && <path d={slice(inner, rf, a0, a1)} className="wheel-fill" style={{ opacity: 0.35 + (v / 10) * 0.65 }} />}
            {[2.5, 5, 7.5].map(t => {
              const rr = inner + ((R - inner) * t) / 10;
              const [ax, ay] = polar(cx, cy, rr, a0), [bx, by] = polar(cx, cy, rr, a1);
              return <path key={t} d={`M${ax},${ay} A${rr},${rr} 0 0 1 ${bx},${by}`} className="wheel-grid" />;
            })}
            <text x={tx} y={ty} textAnchor="middle" dominantBaseline="middle" className="wheel-label">
              {rated ? v : '·'}
            </text>
          </g>
        );
      })}
      <circle cx={cx} cy={cy} r={inner - 4} className="wheel-core" />
    </svg>
  );
}

/** Small multi-series line chart. series: [{ id, label, color, values: [number|null] }] */
export function LineChart({ labels, series, height = 220, max = 10, min = 0 }) {
  const W = 640, H = height, L = 30, Rp = 12, T = 14, B = 28;
  const n = labels.length;
  const x = i => (n === 1 ? (L + W - Rp) / 2 : L + (i / (n - 1)) * (W - L - Rp));
  const y = v => T + (1 - (v - min) / (max - min)) * (H - T - B);
  const ticks = max === 10 ? [0, 5, 10] : [min, (min + max) / 2, max];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="line-chart" role="img" aria-label="Evolución en el tiempo">
      {ticks.map(t => (
        <g key={t}>
          <line x1={L} x2={W - Rp} y1={y(t)} y2={y(t)} className="grid" />
          <text x={L - 8} y={y(t)} textAnchor="end" dominantBaseline="middle" className="tick">{Math.round(t)}</text>
        </g>
      ))}
      {labels.map((lb, i) => (
        <text key={lb + i} x={x(i)} y={H - 8} textAnchor="middle" className="tick">{lb}</text>
      ))}
      {series.map(s => {
        const pts = s.values.map((v, i) => (typeof v === 'number' ? [x(i), y(v)] : null));
        let d = '', pen = false;
        pts.forEach(p => { if (!p) { pen = false; return; } d += `${pen ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`; pen = true; });
        return (
          <g key={s.id}>
            <path d={d} fill="none" stroke={s.color} strokeWidth={s.bold ? 2.2 : 1.5} strokeLinecap="round" strokeLinejoin="round" />
            {pts.map((p, i) => p && <circle key={i} cx={p[0]} cy={p[1]} r={s.bold ? 3.5 : 2.5} fill="var(--ivory)" stroke={s.color} strokeWidth="1.5"><title>{`${s.label} · ${labels[i]}: ${s.values[i]}`}</title></circle>)}
          </g>
        );
      })}
    </svg>
  );
}

/** Paired bars (e.g. income vs expenses). */
export function PairBars({ labels, a, b, aLabel, bLabel, format = v => v, height = 200 }) {
  const W = 640, H = height, B = 26, T = 10;
  const max = Math.max(1, ...a, ...b);
  const n = labels.length;
  const band = (W - 20) / Math.max(n, 1);
  const bw = Math.min(26, band / 3);
  const h = v => ((H - T - B) * v) / max;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="bar-chart" role="img" aria-label={`${aLabel} y ${bLabel} por mes`}>
      <line x1="10" x2={W - 10} y1={H - B} y2={H - B} className="grid" />
      {labels.map((lb, i) => {
        const cx = 10 + band * i + band / 2;
        return (
          <g key={lb + i}>
            <rect x={cx - bw - 2} y={H - B - h(a[i])} width={bw} height={h(a[i])} rx="3" className="bar-a"><title>{`${aLabel} · ${lb}: ${format(a[i])}`}</title></rect>
            <rect x={cx + 2} y={H - B - h(b[i])} width={bw} height={h(b[i])} rx="3" className="bar-b"><title>{`${bLabel} · ${lb}: ${format(b[i])}`}</title></rect>
            <text x={cx} y={H - 8} textAnchor="middle" className="tick">{lb}</text>
          </g>
        );
      })}
    </svg>
  );
}

/** Thin progress ring. */
export function Ring({ value, size = 120, stroke = 6, children, tone = 'var(--forest)' }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value || 0));
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--line)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={tone} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - v)} transform={`rotate(-90 ${size / 2} ${size / 2})`} className="ring-arc" />
      </svg>
      <div className="ring-inner">{children}</div>
    </div>
  );
}
