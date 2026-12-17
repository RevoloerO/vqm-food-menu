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
      proteins: w.proteins,
    }));
  }, []);

  const maxCost = Math.max(...data.map(d => d.cost ?? 0));
  const maxProtein = Math.max(...data.filter(d => d.proteinG).map(d => d.proteinG), 100);
  const costCeil = Math.ceil(maxCost + 0.5);
  const proteinCeil = Math.ceil(maxProtein / 10) * 10;

  const chartH = 220;
  const barW = 100 / data.length;

  const proteinTarget = { low: 35, high: 40 };

  return (
    <div className="wrap">
      <header className="trends-header">
        <h1>Trends</h1>
        <p className="sub">Cost per box and protein per box across all {data.length} weeks.</p>
      </header>

      <section className="trend-section">
        <h2 className="trend-title">Cost / box</h2>
        <div className="trend-chart" role="img" aria-label="Cost per box bar chart">
          <div className="trend-y-axis">
            {[...Array(costCeil + 1)].map((_, i) => (
              <span key={i} className="trend-y-label" style={{ bottom: `${(i / costCeil) * 100}%` }}>
                ${i}
              </span>
            ))}
          </div>
          <div className="trend-bars">
            {data.map(d => {
              const h = d.cost ? (d.cost / costCeil) * 100 : 0;
              return (
                <div key={d.n} className="trend-bar-col" style={{ width: `${barW}%` }}>
                  <div
                    className="trend-bar cost-bar"
                    style={{ height: `${h}%` }}
                    title={`Week ${d.n}: $${d.cost?.toFixed(2) ?? '—'}`}
                  />
                  <span className="trend-bar-label">W{d.n}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="trend-stats">
          <div className="trend-stat">
            <span className="trend-stat-val">
              ${Math.min(...data.filter(d => d.cost).map(d => d.cost)).toFixed(2)}
            </span>
            <span className="trend-stat-lbl">Cheapest</span>
          </div>
          <div className="trend-stat">
            <span className="trend-stat-val">
              ${(data.filter(d => d.cost).reduce((s, d) => s + d.cost, 0) / data.filter(d => d.cost).length).toFixed(2)}
            </span>
            <span className="trend-stat-lbl">Average</span>
          </div>
          <div className="trend-stat">
            <span className="trend-stat-val">
              ${Math.max(...data.filter(d => d.cost).map(d => d.cost)).toFixed(2)}
            </span>
            <span className="trend-stat-lbl">Most expensive</span>
          </div>
        </div>
      </section>

      <section className="trend-section">
        <h2 className="trend-title">Protein / box</h2>
        <p className="trend-note">
          Only weeks with recorded protein grams are shown. The shaded band marks the 35–40g target.
        </p>
        <div className="trend-chart" role="img" aria-label="Protein per box bar chart">
          <div className="trend-y-axis">
            {[...Array(Math.floor(proteinCeil / 20) + 1)].map((_, i) => (
              <span key={i} className="trend-y-label" style={{ bottom: `${((i * 20) / proteinCeil) * 100}%` }}>
                {i * 20}g
              </span>
            ))}
          </div>
          <div className="trend-bars">
            <div
              className="trend-target-band"
              style={{
                bottom: `${(proteinTarget.low / proteinCeil) * 100}%`,
                height: `${((proteinTarget.high - proteinTarget.low) / proteinCeil) * 100}%`,
              }}
              aria-label="Target range: 35–40g"
            />
            {data.map(d => {
              const h = d.proteinG ? (d.proteinG / proteinCeil) * 100 : 0;
              return (
                <div key={d.n} className="trend-bar-col" style={{ width: `${barW}%` }}>
                  {d.proteinG ? (
                    <div
                      className="trend-bar protein-bar"
                      style={{ height: `${h}%` }}
                      title={`Week ${d.n}: ${d.proteinG}g`}
                    />
                  ) : (
                    <div className="trend-bar-empty" title={`Week ${d.n}: no data`} />
                  )}
                  <span className="trend-bar-label">W{d.n}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
