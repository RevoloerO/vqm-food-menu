import { useMemo, useState } from 'react';
import { weeks, PLACEMENT_TOTAL_WEEKS } from '../data/weeks.js';
import WeekCard from '../components/WeekCard.jsx';
import ProteinFilter from '../components/ProteinFilter.jsx';

const PROTEIN_ORDER = ['Chicken', 'Beef', 'Pork', 'Sausage', 'Fish', 'Shrimp', 'Egg'];

export default function Tracker() {
  const [selected, setSelected] = useState([]);
  const [aboutOpen, setAboutOpen] = useState(false);

  const locked = weeks.filter((w) => w.status === 'locked').length;
  const pct = Math.round((locked / PLACEMENT_TOTAL_WEEKS) * 100);

  const options = useMemo(() => {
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

  const visible = useMemo(() => {
    if (selected.length === 0) return weeks;
    return weeks.filter((w) => selected.some((p) => (w.proteins ?? []).includes(p)));
  }, [selected]);

  const toggle = (name) =>
    setSelected((cur) => (cur.includes(name) ? cur.filter((x) => x !== name) : [...cur, name]));

  return (
    <div className="wrap">
      <header className="hero">
        <div className="hero-eyebrow">Claxton Placement</div>
        <h1>
          One week, one new <em>technique.</em>
        </h1>
        <p className="sub">
          A cooking log built to run the length of the placement. Each week keeps the skeleton
          and adds one skill. Nothing counts until the photo proves it was cooked.
        </p>
        <div className="stats-row">
          <div className="stat">
            <span className="stat-num">{locked}</span>
            <span className="stat-label">weeks locked</span>
          </div>
          <div className="stat">
            <span className="stat-num">{pct}%</span>
            <span className="stat-label">of {PLACEMENT_TOTAL_WEEKS} weeks</span>
          </div>
        </div>
        <div className="progress-wrap">
          <div className="progress">
            <div className="fill" style={{ width: `${pct}%` }} />
          </div>
        </div>

        <button
          type="button"
          className="about-toggle"
          onClick={() => setAboutOpen(!aboutOpen)}
        >
          {aboutOpen ? 'Hide rules' : 'About this log'}
        </button>

        {aboutOpen && (
          <div className="about-body">
            <dl>
              <dt>Method</dt>
              <dd>
                Noodle is mixed and sauced. Vegetables stay plain-boiled — they only
                marry the noodle at the microwave.
              </dd>
              <dt>Why</dt>
              <dd>
                Pre-saucing the veg softens it and kills freshness by Friday. Keeping it
                dry holds it firm all week.
              </dd>
              <dt>Lock</dt>
              <dd>
                A week is confirmed only after a photo of what was actually cooked. No
                photo, no lock.
              </dd>
              <dt>Pace</dt>
              <dd>
                One new protein or technique per week. Cheap, familiar base; the skill is
                what changes.
              </dd>
            </dl>
          </div>
        )}
      </header>

      <div className="shead">
        <h2>The Log</h2>
        <span className="note">5 boxes / week, Mon–Fri lunch</span>
      </div>

      <ProteinFilter
        options={options}
        selected={selected}
        onToggle={toggle}
        onClear={() => setSelected([])}
        shown={visible.length}
        total={weeks.length}
      />

      <div className="logmain">
        {visible.map((w) => (
          <WeekCard key={w.n} w={w} />
        ))}

        {visible.length === 0 && (
          <div className="empty">No weeks match that protein.</div>
        )}
      </div>

      <div className="foot">
        Noodle — Shirakiku Japanese-Style Udon, 1kg / 10 bundles, ~$0.55–0.83 per bundle
        (brought from home).
        <br />
        Eggs — 18-pack ~$2.43 (~$0.135 ea). Carrot ~$1.32/pack. Spinach ~$1.97/pack (half per week).
        <br />
        Soy-marinated egg is a standing side dish and carries no protein tag. The Egg
        filter marks only weeks where egg is cooked into the meal itself.
      </div>
    </div>
  );
}
