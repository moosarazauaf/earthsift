/** Tree cover lost around a clicked place, or in a district when asked, year by year since 2001, from the same data as the loss layer. */
import { useEffect, useState } from "react";

import { downloadText } from "../analysis/download";
import type { AoiGeometry } from "../app/types";
import { ShareCard } from "./share";
import { FIRE_RGB, LOSS_FIRST, LOSS_LAST, type LossHere, areaTiles, fetchLossHere, fetchLossIn, lossColour, lossTrend } from "../area/forestLoss";
import { fetchTreeCover2000, fetchTreeCoverIn } from "../area/treeCover";

const W = 300, H = 72;
const haText = (v: number) => v >= 100 ? `${Math.round(v).toLocaleString("en")} ha` : v >= 1 ? `${v.toFixed(1)} ha` : "under 1 ha";

/** The same card for a district, behind a button: it reads up to 400 tiles. */
export function ForestIn({ area, place }: { area: AoiGeometry; place: string }) {
  const [asked, setAsked] = useState<AoiGeometry | null>(null);
  if (asked !== area) return <button onClick={() => setAsked(area)} title="Counts the loss maps of Global Forest Watch, usually under 10 MB">Tree cover lost in this district since {LOSS_FIRST}</button>;
  return <ForestHere lat={0} lon={0} place={place} area={area} />;
}

/** Pass `area` (a district) to count inside it; otherwise a 5 km circle around the point is counted. */
export function ForestHere({ lat, lon, place, area }: { lat: number; lon: number; place: string; area?: AoiGeometry }) {
  // false: the area is too large to count.
  const [loss, setLoss] = useState<LossHere | false | null | undefined>(undefined);
  /** Share of the circle or district that was tree cover in 2000; undefined while reading, null if it could not be read. */
  const [cover, setCover] = useState<number | null | undefined>(undefined);
  useEffect(() => {
    const controller = new AbortController();
    setLoss(undefined); setCover(undefined);
    const read = area ? fetchLossIn(area, controller.signal).then((l) => l ?? false) : fetchLossHere(lat, lon, 5, controller.signal);
    read.then((l) => { if (!controller.signal.aborted) setLoss(l); }, () => { if (!controller.signal.aborted) setLoss(null); });
    // A district too large to count gets no loss, so its tree cover is not read either.
    const trees = !area ? fetchTreeCover2000(lat, lon, 5, controller.signal) : areaTiles(area) ? fetchTreeCoverIn(area, controller.signal) : Promise.resolve(null);
    trees.then((c) => { if (!controller.signal.aborted) setCover(c); }, () => { if (!controller.signal.aborted) setCover(null); });
    return () => controller.abort();
  }, [lat, lon, area]);
  if (loss === undefined) return <p className="muted" role="status">Counting tree cover loss {area ? "in the whole district (up to a minute on a slow line)" : "within 5 km"}…</p>;
  if (loss === null) return <p className="muted">The tree cover loss data could not be read here. Try again in a moment.</p>;
  if (loss === false) return <p className="muted">This district is too large to count whole. Click a place in it for the loss within 5 km.</p>;
  const where = loss.radiusKm ? `within ${loss.radiusKm} km` : `in ${place}`;
  const shape = loss.radiusKm ? "circle" : "district";
  const coverHa = cover == null ? null : cover * loss.areaHa;
  if (loss.totalHa < 1) {
    return (
      <p className="muted">
        No tree cover loss {loss.totalHa > 0 ? "of a hectare or more " : ""}recorded {loss.radiusKm ? `${where} of this point` : where} from {LOSS_FIRST} to {LOSS_LAST}.{" "}
        {cover === undefined ? "Reading how much tree cover there was in 2000…"
          : cover === null ? "Either the trees are still standing, or there was little tree cover here in 2000."
          : cover < 0.01 ? `There was almost no tree cover here in 2000 (under 1% of the ${shape}), so there was little to lose.`
          : `In 2000, ${Math.round(cover * 100)}% of the ${shape} (${haText(coverHa!)}) was tree cover, and it was all still standing in ${LOSS_LAST}.`}
      </p>
    );
  }
  const worst = loss.byYear.reduce((a, b) => (b.ha > a.ha ? b : a));
  const trend = lossTrend(loss.byYear);
  const share = (loss.totalHa / loss.areaHa) * 100;
  const firePct = Math.round((loss.fireHa / loss.totalHa) * 100);
  const cause = firePct >= 70 ? "mostly burned" : firePct >= 30 ? "partly burned, partly cleared or cut" : firePct >= 5 ? "mostly cleared, logged or felled by storms; some burned" : firePct > 0 ? "almost all cleared, logged or felled by storms" : "cleared, logged or felled by storms, not burned";
  const fireRgb = `rgb(${FIRE_RGB.join(",")})`;
  const bw = W / loss.byYear.length;
  // Loss and cover use different sampling (all pixels against a sample of rows), so cap the share at 100%.
  const lostPct = coverHa && coverHa >= 1 ? Math.min(100, (loss.totalHa / coverHa) * 100) : null;
  const lostText = lostPct === null ? null : lostPct < 1 ? "under 1%" : `${Math.round(lostPct)}%`;
  const csv = () => [
    loss.radiusKm ? `# Tree cover loss within ${loss.radiusKm} km of ${place} (${lat.toFixed(4)}, ${lon.toFixed(4)})` : `# Tree cover loss in ${place} (${Math.round(loss.areaHa).toLocaleString("en")} ha; FAO GAUL 2024 outline)`,
    "# Source: Hansen et al. 2013, Global Forest Change 2000-2025 (University of Maryland), via Global Forest Watch tiles; counted by Earthsift, canopy of 30% or more in 2000",
    "# Fire: Tyukavina et al. 2022, tree cover loss from fires (University of Maryland), same pixels",
    `# Tree cover in 2000 (canopy 30% or more), sampled from ${area ? 120 : 30} rows of the Hansen treecover2000 file: ${coverHa == null ? "not read" : `${coverHa.toFixed(0)} ha`}`,
    "year,tree_cover_loss_ha,of_which_fire_ha",
    ...loss.byYear.map((y) => `${y.year},${y.ha.toFixed(2)},${y.fire.toFixed(2)}`),
  ].join("\n") + "\n";
  return (
    <div className="air-here forest-here">
      <div className="air-now">
        <span className="aqi-chip" style={{ background: `rgb(${lossColour(worst.year).join(",")})`, color: "#111" }}>{haText(loss.totalHa)}</span>
        <p>
          <strong>Tree cover lost {loss.radiusKm ? where : "in this district"}, {LOSS_FIRST}–{LOSS_LAST}</strong>
          <br /><span className="muted">
            {cover === undefined ? "Reading the tree cover of 2000…"
              : lostText !== null ? <><strong>{lostText}</strong> of the {haText(coverHa!)} of tree cover standing in 2000</>
              : <>{share < 0.1 ? "under 0.1" : share.toFixed(1)}% of the {shape}&apos;s land and water</>}
            {" "}· worst year {worst.year} ({haText(worst.ha)})
          </span>
        </p>
      </div>
      <p className="air-advice">
        <span className="swatch" style={{ background: fireRgb }} aria-hidden="true" /> {firePct}% from fire ({haText(loss.fireHa)}): {cause}.
        {trend && <> Loss here is {trend}.</>}
      </p>
      <figure className="wind-chart" aria-label={`Tree cover lost each year ${LOSS_FIRST} to ${LOSS_LAST}; most in ${worst.year}, ${haText(worst.ha)}`}>
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" preserveAspectRatio="none" aria-hidden="true">
          {loss.byYear.map((y, i) => {
            const h = (y.ha / worst.ha) * (H - 4);
            const f = (y.fire / worst.ha) * (H - 4);
            return (
              <g key={y.year}>
                <rect x={i * bw + 1} y={H - h} width={bw - 2} height={h} fill={`rgb(${lossColour(y.year).join(",")})`} />
                {f > 0 && <rect x={i * bw + 1} y={H - f} width={bw - 2} height={f} fill={fireRgb} stroke="#000" strokeOpacity="0.35" strokeWidth="0.5" />}
              </g>
            );
          })}
        </svg>
        <figcaption className="muted">Hectares lost each year, {LOSS_FIRST} (left) to {LOSS_LAST} (right); the orange part of each bar burned.</figcaption>
      </figure>
      <p className="muted">Counted from the 30 m Landsat record of Hansen et al. (University of Maryland, via Global Forest Watch). Loss includes clearing, fire, storms and plantation harvests, so it is not all deforestation, and regrowth is not subtracted. Methods changed over the years, so compare single years with care.</p>
      {loss.radiusKm && <ShareCard card="forest" lat={lat} lon={lon} title={`Tree cover loss near ${place}`}
        text={`${place}: ${haText(loss.totalHa)} of tree cover lost ${where} since ${LOSS_FIRST}${lostText ? ` (${lostText} of the tree cover of 2000)` : ""}, worst year ${worst.year}, ${firePct}% from fire${trend ? `; ${trend}` : ""}`} />}
      <button onClick={() => downloadText(`earthsift-tree-cover-loss-${loss.radiusKm ? `${lat.toFixed(2)}_${lon.toFixed(2)}` : place.replace(/[^\w-]+/g, "_")}.csv`, "text/csv", csv())}>Download loss by year (CSV)</button>
    </div>
  );
}
