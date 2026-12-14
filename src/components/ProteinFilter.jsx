export default function ProteinFilter({ options, selected, onToggle, onClear, shown, total }) {
  return (
    <div className="filter-row">
      <span className="filter-label">Filter</span>
      {options.map(({ name, count }) => {
        const on = selected.includes(name);
        return (
          <button
            type="button"
            key={name}
            className={`filter-pill${on ? ' on' : ''}`}
            onClick={() => onToggle(name)}
            aria-pressed={on}
          >
            {name}
            <span className="pill-count">{count}</span>
          </button>
        );
      })}
      {selected.length > 0 && (
        <>
          <button type="button" className="filter-clear-btn" onClick={onClear}>
            Clear
          </button>
          <span className="filter-status">
            {shown} of {total}
          </span>
        </>
      )}
    </div>
  );
}
