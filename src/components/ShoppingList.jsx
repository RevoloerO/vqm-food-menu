import { useState, useEffect, useRef } from 'react';

function parseShoppingItems(breakdown) {
  if (!breakdown) return { items: [], unparsed: [] };
  const items = [];
  const unparsed = [];
  const parts = breakdown.split('·').map(s => s.trim()).filter(Boolean);
  for (const part of parts) {
    if (/^(PROTEIN|NOTE)\b/i.test(part)) { unparsed.push(part); continue; }
    if (/\bpantry\b.*\bunpriced\b/i.test(part) && !/\$/.test(part)) { unparsed.push(part); continue; }
    if (/\bseparate\b/i.test(part) || /\bdinner side\b/i.test(part) || /\bnot part of the dish\b/i.test(part)) continue;
    const mParen = part.match(/^([^$]+?)\s*\([^)]*?(~?\$[\d.,]+)\b[^)]*\)\s*$/);
    if (mParen) {
      items.push({ name: mParen[1].trim(), price: mParen[2], checked: false });
      continue;
    }
    const m = part.match(/^(.+?)\s+(~?\$[\d.,]+(?:\s*est\.?)?)\b(.*)$/);
    if (m) {
      items.push({ name: m[1].trim(), price: m[2].trim(), checked: false });
    } else {
      unparsed.push(part);
    }
  }
  return { items, unparsed };
}

export default function ShoppingList({ breakdown, weekNum, onClose }) {
  const { items: initial, unparsed } = parseShoppingItems(breakdown);
  const [items, setItems] = useState(initial.map((it, i) => ({ ...it, id: i })));
  const dialogRef = useRef(null);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    el.focus();
    document.body.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } };
    el.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      el.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const toggle = (id) => {
    setItems(prev => prev.map(it => it.id === id ? { ...it, checked: !it.checked } : it));
  };

  const done = items.filter(it => it.checked).length;

  return (
    <div className="shopping-overlay" onClick={onClose}>
      <div
        className="shopping-list"
        onClick={e => e.stopPropagation()}
        ref={dialogRef}
        role="dialog"
        aria-label={`Week ${weekNum} shopping list`}
        tabIndex={-1}
      >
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
              <span className="shopping-price">{it.price}</span>
            </li>
          ))}
        </ul>

        {unparsed.length > 0 && (
          <div className="shopping-unparsed">
            <span className="shopping-unparsed-label">Notes:</span>
            {unparsed.map((line, i) => (
              <span key={i} className="shopping-unparsed-line">{line}</span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
