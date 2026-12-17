import { useMemo } from 'react';
import { weeks } from '../data/weeks.js';

function parseCost(str) {
  if (!str) return null;
  const m = str.match(/\$?([\d.]+)/);
  return m ? parseFloat(m[1]) : null;
}

export default function Trends() {
  const data = useMemo(() => {
    return weeks.map(w => ({
      n: w.n,
      cost: parseCost(w.perBox),
      proteinG: w.proteinG ?? null,
    }));
  }, []);

  const costs = data.filter(d => d.cost);
  const minCost = Math.min(...costs.map(d => d.cost));
  const avgCost = costs.reduce((s, d) => s + d.cost, 0) / costs.length;
  const maxCost = Math.max(...costs.map(d => d.cost));
  const costCeil = Math.ceil(maxCost + 0.5);

  const maxProtein = Math.max(...data.filter(d => d.proteinG).map(d => d.proteinG), 100);
  const proteinCeil = Math.ceil(maxProtein / 20) * 20;

  const W = 360;
  const H = 180;
  const pad = { top: 10, right: 10, bottom: 32, left: 40 };
  const cw = W - pad.left - pad.right;
  const ch = H - pad.top - pad.bottom;
  const barGap = 2;
  const barW = (cw - barGap * (data.length - 1)) / data.length;

  function costBar(d, i) {
    const h = d.cost ? (d.cost / costCeil) * ch : 0;
    const x = pad.left + i * (barW + barGap);
    const y = pad.top + ch - h;
    return (
      <g key={d.n}>
        <rect x={x} y={y} width={barW} height={h} fill="var(--chili)" rx="1">
          <title>Week {d.n}: ${d.cost?.toFixed(2) ?? '—'}</title>
        </rect>
        {d.n % 4 === 1 && (
          <text x={x + barW / 2} y={H - 6} textAnchor="middle" className="trend-svg-label">
            {d.n}
          </text>
        )}
      </g>
    );
  }

  function proteinBar(d, i) {
    const h = d.proteinG ? (d.proteinG / proteinCeil) * ch : 0;
    const x = pad.left + i * (barW + barGap);
    const y = pad.top + ch - h;
    return (
      <g key={d.n}>
        {d.proteinG ? (
          <rect x={x} y={y} width={barW} height={h} fill="var(--scallion)" rx="1">
            <title>Week {d.n}: {d.proteinG}g</title>
          </rect>
        ) : (
          <rect x={x} y={pad.top + ch - 1} width={barW} height={1} fill="var(--line)" rx="0.5">
            <title>Week {d.n}: no data</title>
          </rect>
        )}
        {d.n % 4 === 1 && (
          <text x={x + barW / 2} y={H - 6} textAnchor="middle" className="trend-svg-label">
            {d.n}
          </text>
        )}
      </g>
    );
  }

  const costTicks = [];
  for (let i = 0; i <= costCeil; i++) {
    const y = pad.top + ch - (i / costCeil) * ch;
    costTicks.push(
      <g key={i}>
        <line x1={pad.left} x2={W - pad.right} y1={y} y2={y} stroke="var(--line)" strokeWidth="0.5" />
        <text x={pad.left - 4} y={y + 4} textAnchor="end" className="trend-svg-tick">${i}</text>
      </g>
    );
  }

  const proteinTicks = [];
  for (let i = 0; i <= proteinCeil; i += 20) {
    const y = pad.top + ch - (i / proteinCeil) * ch;
    proteinTicks.push(
      <g key={i}>
        <line x1={pad.left} x2={W - pad.right} y1={y} y2={y} stroke="var(--line)" strokeWidth="0.5" />
        <text x={pad.left - 4} y={y + 4} textAnchor="end" className="trend-svg-tick">{i}g</text>
      </g>
    );
  }

  const bandLow = pad.top + ch - (35 / proteinCeil) * ch;
  const bandHigh = pad.top + ch - (40 / proteinCeil) * ch;

  return (
    <div className="wrap">
      <header className="trends-header">
        <h1>Trends</h1>
        <p className="sub">Cost per box and protein per box across all {data.length} weeks.</p>
      </header>

      <section className="trend-section">
        <h2 className="trend-title">Cost / box</h2>
        <svg viewBox={`0 0 ${W} ${H}`} className="trend-svg" role="img" aria-label="Cost per box bar chart">
          {costTicks}
          {data.map((d, i) => costBar(d, i))}
        </svg>

        <div className="trend-stats">
          <div className="trend-stat">
            <span className="trend-stat-val">${minCost.toFixed(2)}</span>
            <span className="trend-stat-lbl">Cheapest</span>
          </div>
          <div className="trend-stat">
            <span className="trend-stat-val">${avgCost.toFixed(2)}</span>
            <span className="trend-stat-lbl">Average</span>
          </div>
          <div className="trend-stat">
            <span className="trend-stat-val">${maxCost.toFixed(2)}</span>
            <span className="trend-stat-lbl">Most expensive</span>
          </div>
        </div>
      </section>

      <section className="trend-section">
        <h2 className="trend-title">Protein / box</h2>
        <p className="trend-note">
          Only weeks with recorded protein grams are shown. The shaded band marks the 35–40g target.
        </p>
        <svg viewBox={`0 0 ${W} ${H}`} className="trend-svg" role="img" aria-label="Protein per box bar chart">
          {proteinTicks}
          <rect x={pad.left} y={bandHigh} width={cw} height={bandLow - bandHigh}
            fill="rgba(74,107,47,.12)" />
          <line x1={pad.left} x2={W - pad.right} y1={bandLow} y2={bandLow}
            stroke="var(--scallion)" strokeWidth="0.5" strokeDasharray="3 2" />
          <line x1={pad.left} x2={W - pad.right} y1={bandHigh} y2={bandHigh}
            stroke="var(--scallion)" strokeWidth="0.5" strokeDasharray="3 2" />
          {data.map((d, i) => proteinBar(d, i))}
        </svg>
      </section>
    </div>
  );
}
