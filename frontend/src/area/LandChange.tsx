/** What the land of the area changed into between 2017 and 2023, counted when asked for. */
import { useEffect, useState } from "react";

import { downloadText } from "../analysis/download";
import { type Aoi, useStore } from "../app/store";
import { transitionsInBrowser } from "../engine/client";
import { type Transitions, classTotals, className, coarseChange, swaps, transitionsCsv } from "../engine/transitions";
import { CLASSES, FIRST_YEAR, LAST_YEAR } from "../engine/urban";

const haText = (v: number) => (v < 10 ? `${v.toFixed(1)} ha` : `${Math.round(v).toLocaleString("en")} ha`);

export function LandChange() {
  const aoi = useStore((s) => s.aoi)!;
  const [asked, setAsked] = useState<Aoi | null>(null);
  if (asked !== aoi) return <button onClick={() => setAsked(aoi)}>What changed from {FIRST_YEAR} to {LAST_YEAR}?</button>;
  return <Changes aoi={aoi} />;
}

function Changes({ aoi }: { aoi: Aoi }) {
  const [t, setT] = useState<Transitions | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    setT(null); setError(null);
    let current = true;
    const run = transitionsInBrowser({ aoi: aoi.geometry });
    run.promise.then((r) => { if (current) setT(r); }, (e: unknown) => { if (current) setError(e instanceof Error ? e.message : "The yearly land-cover maps could not be read."); });
    return () => { current = false; run.cancel(); };
  }, [aoi]);
  if (error) return <p className="note">{error}</p>;
  if (!t) return <p className="muted" role="status">Comparing the land-cover maps of {FIRST_YEAR} and {LAST_YEAR}…</p>;
  const total = t.cells.reduce((a, c) => a + c.ha, 0);
  const same = t.cells.filter((c) => c.from === c.to).reduce((a, c) => a + c.ha, 0);
  // Changes under a thousandth of the area are noise more often than news; the CSV has them all.
  const pairs = swaps(t.cells).filter((c) => c.ha >= total / 1000).slice(0, 5).sort((a, b) => b.ha - a.ha);
  const classes = classTotals(t.cells).filter((c) => Math.abs(c.last - c.first) >= total / 1000);
  return (
    <div className="land-change">
      <h4>Changed from {t.firstYear} to {t.lastYear}</h4>
      <p>{Math.round((same / total) * 100)}% of the land kept its class.{!pairs.length && " No change covers a thousandth of the area or more."}</p>
      {pairs.length > 0 && (
        <ul aria-label="Largest changes">
          {pairs.map((c) => (
            <li key={`${c.from}-${c.to}`}>
              <strong>{className(c.from)} → {className(c.to)}</strong> <span className="mono">{haText(c.ha)}</span>
              <br /><span className="muted">{haText(c.back)} the other way{c.back > c.ha / 2 ? ", so much of this may be map error" : ""}</span>
            </li>
          ))}
        </ul>
      )}
      {classes.length > 0 && (
        <ul aria-label="Change of each class" className="totals">
          {classes.map((c) => (
            <li key={c.code}>
              <span className="swatch" style={{ background: `rgb(${(CLASSES[c.code]?.colour ?? [128, 128, 128]).join(",")})` }} aria-hidden="true" /> {className(c.code)}
              <span className="mono">{c.last > c.first ? "+" : "−"}{haText(Math.abs(c.last - c.first))}</span>
            </li>
          ))}
        </ul>
      )}
      <button onClick={() => downloadText(`earthsift-land-change-${aoi.label.replace(/[^\w-]+/g, "_")}.csv`, "text/csv", transitionsCsv(aoi.label, t))}>Download all changes (CSV)</button>
      <p className="muted">Yearly maps by Impact Observatory, Microsoft and Esri, read at {t.resolution} m.{coarseChange(t.resolution)} These machine-learning maps disagree between years: small changes may not be real, and even a large one-way change can come from the maps rather than the land, so check it on the imagery. Their classes differ from the WorldCover ones above: villages with fields between them often count as built area, so do not compare the two lists.</p>
    </div>
  );
}
