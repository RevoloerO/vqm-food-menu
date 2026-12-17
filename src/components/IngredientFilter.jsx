export default function IngredientFilter({ sections, onToggle, onClear, shown, total }) {
  const anySelected = sections.some(s => s.selected.length > 0);

  return (
    <aside className="sidebar">
      {sections.map(section => (
        <div key={section.key} className="filter">
          <div className="filter-head">
            <span className="filter-title">{section.label}</span>
            {section.selected.length > 0 && (
              <button type="button" className="filter-clear" onClick={() => onClear(section.key)}>
                Clear
              </button>
            )}
          </div>

          <div className="filter-list">
            {section.options.map(({ name, count }) => {
              const on = section.selected.includes(name);
              return (
                <button
                  type="button"
                  key={name}
                  className={`filter-opt${on ? ' on' : ''}`}
                  onClick={() => onToggle(section.key, name)}
                  aria-pressed={on}
                >
                  <span className="filter-box" aria-hidden="true" />
                  <span className="filter-name">{name}</span>
                  <span className="filter-count">{count}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}

      <div className="filter-foot">
        {!anySelected
          ? `Showing all ${total} weeks`
          : `Showing ${shown} of ${total} weeks`}
      </div>
    </aside>
  );
}
