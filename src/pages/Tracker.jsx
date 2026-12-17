import { useMemo, useState } from 'react';
import { weeks, PLACEMENT_TOTAL_WEEKS } from '../data/weeks.js';
import WeekCard, { VEG_WORDS, VEG_FILTER_WORDS, CARB_WORDS, PROTEIN_WORDS } from '../components/WeekCard.jsx';
import IngredientFilter from '../components/IngredientFilter.jsx';

const PROTEIN_ORDER = ['Chicken', 'Beef', 'Pork', 'Sausage', 'Fish', 'Shrimp', 'Egg'];

const VEG_MERGE = { iceberg: 'lettuce' };
const VEG_FALSE_PATTERNS = [/\bsardines?\s+in\s+tomato/i, /\bkimchi\s+tuna/i, /\btomato\s+(?:sauce|root)/i];

function extractFilterVegs(components) {
  const found = new Set();
  for (const c of components) {
    const lo = c.label.toLowerCase();
    if (VEG_FALSE_PATTERNS.some(p => p.test(lo))) continue;
    for (const w of VEG_FILTER_WORDS) {
      if (lo.includes(w)) {
        const key = VEG_MERGE[w] || w;
        found.add(key.charAt(0).toUpperCase() + key.slice(1));
      }
    }
    if (lo.includes('iceberg')) found.add('Lettuce');
  }
  return [...found];
}

function extractIngredients(components, wordList) {
  const found = new Set();
  for (const c of components) {
    const lo = c.label.toLowerCase();
    for (const w of wordList) {
      if (lo.includes(w)) found.add(w.charAt(0).toUpperCase() + w.slice(1));
    }
  }
  return [...found];
}

export default function Tracker() {
  const [proteinSel, setProteinSel] = useState([]);
  const [vegSel, setVegSel] = useState([]);
  const [carbSel, setCarbSel] = useState([]);

  const locked = weeks.filter((w) => w.status === 'locked').length;
  const pct = Math.round((locked / PLACEMENT_TOTAL_WEEKS) * 100);

  const proteinOptions = useMemo(() => {
    const counts = new Map();
    for (const w of weeks) {
      for (const p of w.proteins ?? []) counts.set(p, (counts.get(p) ?? 0) + 1);
    }
    return [...counts.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => {
        const ai = PROTEIN_ORDER.indexOf(a.name);
        const bi = PROTEIN_ORDER.indexOf(b.name);
        return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi) || a.name.localeCompare(b.name);
      });
  }, []);

  const vegOptions = useMemo(() => {
    const counts = new Map();
    for (const w of weeks) {
      for (const v of extractFilterVegs(w.components)) {
        counts.set(v, (counts.get(v) ?? 0) + 1);
      }
    }
    return [...counts.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, []);

  const carbOptions = useMemo(() => {
    const counts = new Map();
    for (const w of weeks) {
      for (const c of extractIngredients(w.components, CARB_WORDS)) {
        counts.set(c, (counts.get(c) ?? 0) + 1);
      }
    }
    return [...counts.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, []);

  const visible = useMemo(() => {
    return weeks.filter((w) => {
      if (proteinSel.length > 0 && !proteinSel.some((p) => (w.proteins ?? []).includes(p))) return false;
      if (vegSel.length > 0) {
        const vegs = extractFilterVegs(w.components);
        if (!vegSel.some(v => vegs.includes(v))) return false;
      }
      if (carbSel.length > 0) {
        const carbs = extractIngredients(w.components, CARB_WORDS);
        if (!carbSel.some(c => carbs.includes(c))) return false;
      }
      return true;
    });
  }, [proteinSel, vegSel, carbSel]);

  const toggle = (key, name) => {
    const setter = key === 'protein' ? setProteinSel : key === 'veg' ? setVegSel : setCarbSel;
    setter((cur) => (cur.includes(name) ? cur.filter((x) => x !== name) : [...cur, name]));
  };

  const clear = (key) => {
    const setter = key === 'protein' ? setProteinSel : key === 'veg' ? setVegSel : setCarbSel;
    setter([]);
  };

  const sections = [
    { key: 'protein', label: 'Protein', options: proteinOptions, selected: proteinSel },
    { key: 'veg', label: 'Veg', options: vegOptions, selected: vegSel },
    { key: 'carb', label: 'Carb', options: carbOptions, selected: carbSel },
  ];

  return (
    <div className="wrap">
      <header className="hero">
        <div className="eyebrow">Claxton Placement · Meal Log</div>
        <h1>
          One week,
          <br />
          one new <em>technique.</em>
        </h1>
        <p className="sub">
          A cooking log built to run the length of the placement. Each week keeps the skeleton — noodle,
          spinach, egg, protein — and adds one skill. Nothing counts until the photo proves it was cooked.
        </p>
        <div className="meterRow">
          <div className="meter">
            <div className="num">{locked}</div>
            <div className="lbl">Weeks Locked</div>
          </div>
          <div className="meter">
            <div className="num">{PLACEMENT_TOTAL_WEEKS}</div>
            <div className="lbl">Weeks In Placement</div>
          </div>
          <div className="meter">
            <div className="num">{pct}%</div>
            <div className="lbl">Logged</div>
          </div>
        </div>
        <div className="progress">
          <div className="fill" style={{ width: `${pct}%` }} />
          <div className="ghost" />
        </div>
      </header>

      <div className="rules">
        <div className="rule">
          <span className="k">METHOD</span>
          <span className="v">
            Noodle is mixed and sauced. Vegetables go in the same box but stay plain-boiled — they only
            marry the noodle at the microwave.
          </span>
        </div>
        <div className="rule">
          <span className="k">WHY</span>
          <span className="v">
            Pre-saucing the veg softens it and kills freshness by Friday. Keeping it dry holds it firm all
            week.
          </span>
        </div>
        <div className="rule">
          <span className="k">LOCK</span>
          <span className="v">
            A week is confirmed only after a photo of what was actually cooked. No photo, no lock.
          </span>
        </div>
        <div className="rule">
          <span className="k">PACE</span>
          <span className="v">
            One new protein or technique per week. Cheap, familiar base; the skill is what changes.
          </span>
        </div>
      </div>

      <div className="shead">
        <h2>The Log</h2>
        <span className="note">5 boxes / week · Mon–Fri lunch</span>
      </div>

      <div className="layout">
        <IngredientFilter
          sections={sections}
          onToggle={toggle}
          onClear={clear}
          shown={visible.length}
          total={weeks.length}
        />

        <div className="logmain">
          {visible.map((w) => (
            <WeekCard key={w.n} w={w} />
          ))}

          {visible.length === 0 && (
            <div className="empty">No weeks match those filters.</div>
          )}
        </div>
      </div>

      <div className="foot">
        NOODLE — Shirakiku Japanese-Style Udon · 1kg / 10 bundles · ~$0.55–0.83 per bundle (brought from
        home)
        <br />
        EGGS — 18-pack ~$2.43 (~$0.135 ea) · CARROT ~$1.32/pack · SPINACH ~$1.97/pack (half per week)
        <br />
        SOY-MARINATED EGG — standing side dish, present every week, so it carries no protein tag. The Egg
        filter marks only weeks where egg is cooked into the meal itself.
      </div>
    </div>
  );
}
