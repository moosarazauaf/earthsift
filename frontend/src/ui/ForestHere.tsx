/** Tree cover lost around a clicked place, year by year since 2001, from the same data as the loss layer. */
import { useEffect, useState } from "react";

import { downloadText } from "../analysis/download";
import { ShareCard } from "./share";
import { LOSS_FIRST, LOSS_LAST, type LossHere, fetchLossHere, lossColour, lossTrend } from "../area/forestLoss";

const W = 300, H = 72;
const haText = (v: number) => v >= 100 ? `${Math.round(v).toLocaleString("en")} ha` : v >= 1 ? `${v.toFixed(1)} ha` : "under 1 ha";

export function ForestHere({ lat, lon, place }: { lat: number; lon: number; place: string }) {
  const [loss, setLoss] = useState<LossHere | null | undefined>(undefined);
  useEffect(() => {
    const controller = new AbortController();
    setLoss(undefined);
    fetchLossHere(lat, lon, 5, controller.signal).then((l) => setLoss(l), () => { if (!controller.signal.aborted) setLoss(null); });
    return () => controller.abort();
  }, [lat, lon]);
  if (loss === undefined) return <p className="muted" role="status">Counting tree cover loss within 5 km…</p>;
  if (loss === null) return <p className="muted">The tree cover loss data could not be read here. Try again in a moment.</p>;
  if (loss.totalHa < 1) return <p className="muted">No tree cover loss recorded within {loss.radiusKm} km of this point from {LOSS_FIRST} to {LOSS_LAST}. Either the trees are still standing, or there was little tree cover here in 2000.</p>;
  const worst = loss.byYear.reduce((a, b) => (b.ha > a.ha ? b : a));
  const trend = lossTrend(loss.byYear);
  const share = (loss.totalHa / loss.circleHa) * 100;
  const bw = W / loss.byYear.length;
  const csv = () => [
    `# Tree cover loss within ${loss.radiusKm} km of ${place} (${lat.toFixed(4)}, ${lon.toFixed(4)})`,
    "# Source: Hansen et al. 2013, Global Forest Change 2000-2025 (University of Maryland), via Global Forest Watch tiles; counted by Earthsift at about 19 m, canopy of 30% or more in 2000",
    "year,tree_cover_loss_ha",
    ...loss.byYear.map((y) => `${y.year},${y.ha.toFixed(2)}`),
  ].join("\n") + "\n";
  return (
    <div className="air-here forest-here">
      <div className="air-now">
        <span className="aqi-chip" style={{ background: `rgb(${lossColour(worst.year).join(",")})`, color: "#111" }}>{haText(loss.totalHa)}</span>
        <p>
          <strong>Tree cover lost within {loss.radiusKm} km, {LOSS_FIRST}–{LOSS_LAST}</strong>
          <br /><span className="muted">{share < 0.1 ? "under 0.1" : share.toFixed(1)}% of the circle's land and water · worst year {worst.year} ({haText(worst.ha)})</span>
        </p>
      </div>
      {trend && <p className="air-advice">Loss here is {trend}.</p>}
      <figure className="wind-chart" aria-label={`Tree cover lost each year ${LOSS_FIRST} to ${LOSS_LAST}; most in ${worst.year}, ${haText(worst.ha)}`}>
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" preserveAspectRatio="none" aria-hidden="true">
          {loss.byYear.map((y, i) => {
            const h = (y.ha / worst.ha) * (H - 4);
            return <rect key={y.year} x={i * bw + 1} y={H - h} width={bw - 2} height={h} fill={`rgb(${lossColour(y.year).join(",")})`} />;
          })}
        </svg>
        <figcaption className="muted">Hectares lost each year, {LOSS_FIRST} (left) to {LOSS_LAST} (right).</figcaption>
      </figure>
      <p className="muted">Counted from the 30 m Landsat record of Hansen et al. (University of Maryland, via Global Forest Watch). Loss includes clearing, fire, storms and plantation harvests, so it is not all deforestation, and regrowth is not subtracted. Methods changed over the years, so compare single years with care.</p>
      <ShareCard card="forest" lat={lat} lon={lon} title={`Tree cover loss near ${place}`}
        text={`${place}: ${haText(loss.totalHa)} of tree cover lost within ${loss.radiusKm} km since ${LOSS_FIRST}, worst year ${worst.year}${trend ? `; ${trend}` : ""}`} />
      <button onClick={() => downloadText(`earthsift-tree-cover-loss-${lat.toFixed(2)}_${lon.toFixed(2)}.csv`, "text/csv", csv())}>Download loss by year (CSV)</button>
    </div>
  );
}
