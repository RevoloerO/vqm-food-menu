import { useState } from 'react';

function parseShoppingItems(breakdown) {
  if (!breakdown) return { items: [], unparsed: [] };
  const items = [];
  const unparsed = [];
  const parts = breakdown.split('·').map(s => s.trim()).filter(Boolean);
  for (const part of parts) {
    const m = part.match(/^(.+?)\s+(\~?\$[\d.,]+(?:\s*\(.*?\))?)$/);
    if (m) {
      items.push({ name: m[1].trim(), price: m[2].trim(), checked: false });
    } else {
      const m2 = part.match(/(\~?\$[\d.,]+)/);
      if (m2) {
        const idx = part.indexOf(m2[1]);
        items.push({ name: part.slice(0, idx).trim(), price: m2[1], checked: false });
      } else {
        unparsed.push(part);
      }
    }
  }
  return { items, unparsed };
}

export default function ShoppingList({ breakdown, weekNum, onClose }) {
  const { items: initial, unparsed } = parseShoppingItems(breakdown);
  const [items, setItems] = useState(initial.map((it, i) => ({ ...it, id: i })));

  const toggle = (id) => {
    setItems(prev => prev.map(it => it.id === id ? { ...it, checked: !it.checked } : it));
  };

  const done = items.filter(it => it.checked).length;

  return (
    <div className="shopping-overlay" onClick={onClose}>
      <div className="shopping-list" onClick={e => e.stopPropagation()}>
        <div className="shopping-head">
          <h3>Week {weekNum} Shopping List</h3>
          <button type="button" className="shopping-close" onClick={onClose} aria-label="Close shopping list">
            ✕
          </button>
        </div>

        <div className="shopping-progress">
          {done} of {items.length} items
        </div>

        <ul className="shopping-items">
          {items.map(it => (
            <li key={it.id} className={`shopping-item${it.checked ? ' done' : ''}`}>
              <button
                type="button"
                className="shopping-check"
                onClick={() => toggle(it.id)}
                aria-label={it.checked ? `Uncheck ${it.name}` : `Check ${it.name}`}
                aria-pressed={it.checked}
              >
                <span className="shopping-box" aria-hidden="true">{it.checked ? '✓' : ''}</span>
              </button>
              <span className="shopping-name">{it.name}</span>
              <span className="shopping-dots" />
              <span className="shopping-price">{it.price}</span>
            </li>
          ))}
        </ul>

        {unparsed.length > 0 && (
          <div className="shopping-unparsed">
            <span className="shopping-unparsed-label">Could not parse:</span>
            {unparsed.map((line, i) => (
              <span key={i} className="shopping-unparsed-line">{line}</span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
