import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge.jsx';

function extractDishName(technique) {
  if (!technique) return null;
  const dash = technique.indexOf('—');
  if (dash > 0 && dash < 80) return technique.slice(0, dash).trim();
  const period = technique.indexOf('.');
  if (period > 0 && period < 80) return technique.slice(0, period).trim();
  return technique.slice(0, 60).trim();
}

export default function WeekCard({ w }) {
  const dishName = extractDishName(w.technique);

  return (
    <article className="card">
      {w.img ? (
        <img className="card-photo" src={w.img} alt={`Week ${w.n} meal prep`} loading="lazy" />
      ) : (
        <div className="card-no-photo">No photo yet</div>
      )}

      <div className="card-meta">
        <span className="card-week">Week {w.n}</span>
        <span className="card-dates">{w.dates}</span>
        <StatusBadge status={w.status} />
      </div>

      {dishName && <h3 className="card-title">{dishName}</h3>}

      {(w.total || w.perBox) && (
        <div className="card-numbers">
          {w.perBox && (
            <div className="card-num-block">
              <div className="card-num-value">{w.perBox.replace(/ \/ .*/, '').replace('~', '')}</div>
              <div className="card-num-label">per box</div>
            </div>
          )}
          {w.total && (
            <div className="card-num-block">
              <div className="card-num-value">{w.total}</div>
              <div className="card-num-label">week total</div>
            </div>
          )}
        </div>
      )}

      {w.components.length > 0 && (
        <ul className="card-ingredients">
          {w.components.map((c, i) => (
            <li key={i}>
              <span className="ing-dot" style={{ background: c.color }} />
              {c.label}
            </li>
          ))}
        </ul>
      )}

      {w.technique && (
        <div className="card-technique">
          <div className="card-technique-label">Method</div>
          <p>{w.technique}</p>
          {w.recipe && (
            <Link className="recipelink" to={w.recipe}>
              Full recipe
            </Link>
          )}
        </div>
      )}

      {w.breakdown && <div className="card-cost">{w.breakdown}</div>}

      {w.photo === true && <div className="card-photo-status yes">Photo confirmed</div>}
      {w.photo === false && <div className="card-photo-status no">Awaiting photo</div>}
    </article>
  );
}
