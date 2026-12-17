import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import StatusBadge from './StatusBadge.jsx';
import ShoppingList from './ShoppingList.jsx';
import bentoThemes from '../data/bentoThemes.json';

gsap.registerPlugin(useGSAP, ScrollTrigger);

function getTheme(weekNum) {
  const idx = ((weekNum - 1) % 50);
  return bentoThemes[idx];
}

function extractLidColor(lid) {
  const m = lid.match(/#[0-9a-fA-F]{6}/);
  return m ? m[0] : lid;
}

function extractDishName(technique) {
  if (!technique) return null;
  const dash = technique.indexOf('—');
  if (dash > 0 && dash < 80) return technique.slice(0, dash).trim();
  const period = technique.indexOf('.');
  if (period > 0 && period < 80) return technique.slice(0, period).trim();
  return technique.slice(0, 60).trim();
}

function parseCost(str) {
  if (!str) return null;
  const m = str.match(/\$?([\d.]+)/);
  return m ? parseFloat(m[1]) : null;
}

export const CARB_WORDS = ['rice', 'noodle', 'pasta', 'rotini', 'udon', 'risotto', 'potato', 'fries', 'bread', 'tortilla', 'wrap', 'bun'];
export const VEG_WORDS = ['spinach', 'cabbage', 'lettuce', 'cucumber', 'okra', 'cilantro', 'carrot', 'broccoli', 'cauliflower', 'corn', 'bok choy', 'bean sprout', 'tomato', 'onion', 'pepper', 'celery', 'zucchini', 'mushroom', 'kimchi', 'coleslaw', 'salad', 'green', 'veggie', 'pickled', 'peas', 'asparagus', 'parsnip', 'sweet potato', 'beet', 'iceberg', 'veg'];
export const VEG_FILTER_WORDS = ['spinach', 'cabbage', 'lettuce', 'cucumber', 'okra', 'cilantro', 'carrot', 'broccoli', 'cauliflower', 'corn', 'bok choy', 'bean sprout', 'onion', 'pepper', 'celery', 'zucchini', 'mushroom', 'peas', 'asparagus', 'parsnip', 'sweet potato', 'beet', 'green bean', 'california veg'];
export const PROTEIN_WORDS = ['chicken', 'drumstick', 'thigh', 'breast', 'wing', 'pork', 'beef', 'steak', 'fish', 'salmon', 'tilapia', 'sardine', 'shrimp', 'egg', 'spam', 'bacon', 'sausage', 'char siu', 'teriyaki', 'katsu', 'meatball', 'patty', 'luncheon', 'gizzard', 'tuna'];

const PROTEIN_DISH_PATTERNS = [/\bsardines?\s+in\s+tomato/i, /\bkimchi\s+tuna/i, /\btomato\s+(?:sauce|root)/i];

function categorizeComponents(components) {
  const cats = { protein: [], veg: [], carb: [], other: [] };
  for (const c of components) {
    const lo = c.label.toLowerCase();
    const isProtein = PROTEIN_WORDS.some(w => lo.includes(w));
    const isCarb = CARB_WORDS.some(w => lo.includes(w));
    const isProteinDish = PROTEIN_DISH_PATTERNS.some(p => p.test(lo));
    const isVeg = !isProteinDish && VEG_WORDS.some(w => lo.includes(w));
    if (isProtein) cats.protein.push(c);
    if (isVeg) cats.veg.push(c);
    if (isCarb) cats.carb.push(c);
    if (!isProtein && !isVeg && !isCarb) cats.other.push(c);
  }
  return cats;
}

function parseBreakdownLines(breakdown) {
  if (!breakdown) return [];
  return breakdown.split('·').map(s => {
    const t = s.trim();
    const m = t.match(/^(.+?)\s+(\$[\d.,~]+(?:\s*\(.*?\))?)$/);
    if (m) return { item: m[1].trim(), price: m[2].trim() };
    const m2 = t.match(/(\$[\d.,~]+)/);
    if (m2) {
      const idx = t.indexOf(m2[1]);
      return { item: t.slice(0, idx).trim(), price: m2[1] };
    }
    return { item: t, price: '' };
  }).filter(l => l.item);
}

export default function WeekCard({ w }) {
  const cardRef = useRef(null);
  const lidRef = useRef(null);
  const perBoxNumRef = useRef(null);
  const totalNumRef = useRef(null);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const receiptRef = useRef(null);
  const [lidOpen, setLidOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const shopBtnRef = useRef(null);
  const lidManualRef = useRef(false);
  const scrollTriggerRef = useRef(null);

  const dishName = extractDishName(w.technique);
  const cats = categorizeComponents(w.components);
  const perBoxVal = parseCost(w.perBox);
  const totalVal = parseCost(w.total);
  const receiptLines = parseBreakdownLines(w.breakdown);
  const theme = getTheme(w.n);

  const themeVars = {
    '--bt-box': theme.box,
    '--bt-box-ink': theme.boxInk,
    '--bt-lid': theme.lid,
    '--bt-lid-solid': extractLidColor(theme.lid),
    '--bt-lid-ink': theme.lidInk,
    '--bt-protein-bg': theme.protein.bg,
    '--bt-protein-ink': theme.protein.ink,
    '--bt-veg-bg': theme.veg.bg,
    '--bt-veg-ink': theme.veg.ink,
    '--bt-carb-bg': theme.carb.bg,
    '--bt-carb-ink': theme.carb.ink,
    '--bt-cost-bg': theme.cost.bg,
    '--bt-cost-ink': theme.cost.ink,
  };

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(
      {
        motion: '(prefers-reduced-motion: no-preference)',
        reduce: '(prefers-reduced-motion: reduce)',
      },
      (ctx) => {
        const { reduce } = ctx.conditions;
        if (reduce) {
          gsap.set(lidRef.current, { xPercent: 100, autoAlpha: 0 });
          const cells = cardRef.current.querySelectorAll('.bento-cell');
          if (cells.length) gsap.set(cells, { autoAlpha: 1, scale: 1 });
          setLidOpen(true);
          return;
        }

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: cardRef.current,
            start: 'top 80%',
            end: 'bottom top',
            toggleActions: 'play none none none',
            onEnter: () => { if (!lidManualRef.current) setLidOpen(true); },
          },
        });
        scrollTriggerRef.current = tl.scrollTrigger;

        tl.fromTo(
          lidRef.current,
          { xPercent: 0, autoAlpha: 1 },
          { xPercent: 105, autoAlpha: 0, duration: 0.5, ease: 'power2.inOut' }
        );

        const cells = cardRef.current.querySelectorAll('.bento-cell');
        if (cells.length) {
          tl.fromTo(
            cells,
            { autoAlpha: 0, scale: 0.85 },
            { autoAlpha: 1, scale: 1, duration: 0.3, ease: 'power2.out', stagger: 0.08 },
            '-=0.15'
          );
        }

        if (perBoxNumRef.current && perBoxVal) {
          const el = perBoxNumRef.current;
          const counter1 = { v: 0 };
          tl.fromTo(
            counter1,
            { v: 0 },
            { v: perBoxVal, duration: 0.6, ease: 'power1.out', onUpdate() { el.textContent = '$' + counter1.v.toFixed(2); } },
            '-=0.2'
          );
        }
        if (totalNumRef.current && totalVal) {
          const el = totalNumRef.current;
          const counter2 = { v: 0 };
          tl.fromTo(
            counter2,
            { v: 0 },
            { v: totalVal, duration: 0.6, ease: 'power1.out', onUpdate() { el.textContent = '$' + counter2.v.toFixed(2); } },
            '<'
          );
        }
      }
    );
  }, { scope: cardRef });

  function toggleLid() {
    const next = !lidOpen;
    setLidOpen(next);
    lidManualRef.current = true;
    if (scrollTriggerRef.current) {
      scrollTriggerRef.current.disable();
    }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cells = cardRef.current?.querySelectorAll('.bento-cell');
    if (next) {
      if (reduce) {
        gsap.set(lidRef.current, { xPercent: 105, autoAlpha: 0 });
        if (cells?.length) gsap.set(cells, { autoAlpha: 1, scale: 1 });
      } else {
        gsap.to(lidRef.current, { xPercent: 105, autoAlpha: 0, duration: 0.4, ease: 'power2.inOut' });
        if (cells?.length) gsap.to(cells, { autoAlpha: 1, scale: 1, duration: 0.3, ease: 'power2.out', stagger: 0.05 });
      }
    } else {
      if (reduce) {
        gsap.set(lidRef.current, { xPercent: 0, autoAlpha: 1 });
        if (cells?.length) gsap.set(cells, { autoAlpha: 0, scale: 0.85 });
      } else {
        gsap.to(lidRef.current, { xPercent: 0, autoAlpha: 1, duration: 0.4, ease: 'power2.inOut' });
        if (cells?.length) gsap.to(cells, { autoAlpha: 0, scale: 0.85, duration: 0.3, ease: 'power2.in' });
      }
    }
  }

  function toggleReceipt() {
    setReceiptOpen(prev => {
      const next = !prev;
      requestAnimationFrame(() => {
        if (!receiptRef.current) return;
        const mm = window.matchMedia('(prefers-reduced-motion: reduce)');
        if (mm.matches) return;

        if (next) {
          const lines = receiptRef.current.querySelectorAll('.receipt-line');
          gsap.fromTo(receiptRef.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, ease: 'power1.out' });
          if (lines.length) {
            gsap.fromTo(lines, { autoAlpha: 0, y: -6 }, { autoAlpha: 1, y: 0, duration: 0.15, ease: 'power1.out', stagger: { each: 0.03, from: 'start' } });
          }
        }
      });
      return next;
    });
  }

  const perBoxDisplay = w.perBox ? w.perBox.replace(/ \/ .*/, '').replace('~', '') : null;
  const hasReceipt = receiptLines.length > 0 || w.total || w.perBox;

  return (
    <article className="bento-card" ref={cardRef} style={themeVars}>
      <div className="bento-meta">
        <span className="bento-week">Week {w.n}</span>
        <span className="bento-dates">{w.dates}</span>
        <StatusBadge status={w.status} />
      </div>

      {dishName && <h3 className="bento-dish">{dishName}</h3>}

      <div className="bento-box">
        <button
          type="button"
          className="lid-toggle"
          onClick={toggleLid}
          aria-label={lidOpen ? 'Close bento box lid' : 'Open bento box lid'}
          aria-expanded={lidOpen}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={lidOpen ? 'M24 0 L24 24 L0 0 Z' : 'M24 0 L24 24 L0 0 Z'} />
          </svg>
        </button>
        <div className="bento-lid" ref={lidRef}>
          <span className="lid-label">Week {w.n}</span>
        </div>

        <div className="bento-photo-cell">
          {w.img ? (
            <img className="bento-photo" src={w.img} alt={`Week ${w.n}`} loading="lazy" />
          ) : (
            <div className="bento-no-photo">No photo yet</div>
          )}
        </div>

        <div className="bento-compartments">
          <div className="bento-cell cell-protein">
            <div className="cell-label">Protein</div>
            <div className="cell-items">
              {cats.protein.map((c, i) => (
                <span key={i} className="cell-item">
                  <span className="cell-dot" style={{ background: c.color }} />
                  {c.label}
                </span>
              ))}
              {cats.other.map((c, i) => (
                <span key={`o${i}`} className="cell-item">
                  <span className="cell-dot" style={{ background: c.color }} />
                  {c.label}
                </span>
              ))}
            </div>
          </div>

          <div className="bento-cell cell-veg">
            <div className="cell-label">Veg</div>
            <div className="cell-items">
              {cats.veg.map((c, i) => (
                <span key={i} className="cell-item">
                  <span className="cell-dot" style={{ background: c.color }} />
                  {c.label}
                </span>
              ))}
              {cats.veg.length === 0 && <span className="cell-empty">—</span>}
            </div>
          </div>

          <div className="bento-cell cell-carb">
            <div className="cell-label">Carb</div>
            <div className="cell-items">
              {cats.carb.map((c, i) => (
                <span key={i} className="cell-item">
                  <span className="cell-dot" style={{ background: c.color }} />
                  {c.label}
                </span>
              ))}
              {cats.carb.length === 0 && <span className="cell-empty">—</span>}
            </div>
          </div>

          <button
            type="button"
            className={`bento-cell cell-cost${receiptOpen ? ' open' : ''}`}
            onClick={hasReceipt ? toggleReceipt : undefined}
            aria-expanded={receiptOpen}
            aria-label={`Cost: ${perBoxDisplay || ''} per box. ${hasReceipt ? 'Tap for receipt.' : ''}`}
          >
            <div className="cell-label">Cost / box</div>
            {perBoxDisplay && (
              <div className="cost-value" ref={perBoxNumRef}>{perBoxDisplay}</div>
            )}
            {w.total && (
              <div className="cost-total">
                <span ref={totalNumRef}>{w.total}</span> total
              </div>
            )}
            {hasReceipt && <div className="cost-tap-hint">{receiptOpen ? 'close' : 'receipt'}</div>}
          </button>
        </div>
      </div>

      {receiptOpen && (
        <div className="receipt" ref={receiptRef}>
          <div className="receipt-paper">
            {receiptLines.map((line, i) => (
              <div key={i} className="receipt-line receipt-item">
                <span className="receipt-name">{line.item}</span>
                <span className="receipt-dots" />
                <span className="receipt-price">{line.price}</span>
              </div>
            ))}
            {receiptLines.length > 0 && <div className="receipt-line receipt-rule" />}
            {w.total && (
              <div className="receipt-line receipt-total-line">
                <span>TOTAL</span>
                <span>{w.total}</span>
              </div>
            )}
            {w.perBox && (
              <div className="receipt-line receipt-stamp">
                {w.perBox.replace('~', '')}
              </div>
            )}
          </div>
        </div>
      )}

      {w.breakdown && (
        <button
          ref={shopBtnRef}
          type="button"
          className="shopping-btn"
          onClick={() => setShopOpen(true)}
        >
          Repeat this week
        </button>
      )}

      {shopOpen && (
        <ShoppingList
          breakdown={w.breakdown}
          weekNum={w.n}
          onClose={() => { setShopOpen(false); shopBtnRef.current?.focus(); }}
        />
      )}

      {w.technique && (
        <div className="bento-method">
          <p>{w.technique}</p>
          {w.recipe && (
            <Link className="bento-recipe-link" to={w.recipe}>
              Full recipe
            </Link>
          )}
        </div>
      )}

      {w.photo === true && <div className="bento-confirmed">Photo confirmed</div>}
      {w.photo === false && <div className="bento-pending">Awaiting photo</div>}
    </article>
  );
}
