/** The weather, air and week-ahead warnings for one saved place, read when My places opens. */
import { useEffect, useState } from "react";

import type { AoiGeometry } from "../app/types";
import { type Brief, briefLine, fetchBrief } from "../area/brief";
import { centreOf } from "../area/watch";

export function PlaceBrief({ geometry }: { geometry: AoiGeometry }) {
  const [brief, setBrief] = useState<Brief | null | undefined>(undefined);
  useEffect(() => {
    let live = true;
    const { lat, lon } = centreOf(geometry);
    fetchBrief(lat, lon).then((b) => { if (live) setBrief(b); }, () => { if (live) setBrief(null); });
    return () => { live = false; };
  }, [geometry]);
  if (brief === undefined) return <p className="place-brief muted" role="status">Reading the weather and air…</p>;
  if (brief === null) return null;
  const line = briefLine(brief);
  return (
    <div className="place-brief">
      {line && <p>{line}</p>}
      {brief.warnings.map((w) => <p key={w.kind} className="note">{w.text}</p>)}
      {!brief.warnings.length && <p className="muted">No heavy rain, dangerous heat, severe cold, frost, gales, unhealthy air or dense fog in the forecast, and no nearby river heading for its yearly peak.</p>}
    </div>
  );
}
