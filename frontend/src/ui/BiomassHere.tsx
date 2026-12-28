/** Living wood and its carbon around a clicked place, or in a district, since 2005. Read only when asked: up to about 10 MB. */
import { useEffect, useState } from "react";

import { downloadText } from "../analysis/download";
import type { AoiGeometry } from "../app/types";
import { BIOMASS_YEARS, type BiomassYear, CARBON_FRACTION, type BiomassVerdict, biomassChange, biomassJump, fetchBiomassHere, fetchBiomassIn } from "../area/biomass";
import { CO2_PER_C } from "../engine/carbon";
import { ShareCard } from "./share";

const W = 300, H = 72, FIRST = BIOMASS_YEARS[0]!, LAST = BIOMASS_YEARS.at(-1)!;
const tonnes = (t: number) => t >= 1e6 ? `${(t / 1e6).toFixed(1)} million t` : t >= 1000 ? `${Math.round(t / 1000).toLocaleString("en")},000 t` : `${Math.round(t)} t`;
const VERDICT: Record<BiomassVerdict, string> = {
  loss: "a clear loss, larger than the uncertainty of both maps",
  "likely loss": "a likely loss, though the two ranges overlap",
  unclear: "too small to tell from the uncertainty of the maps",
  "likely gain": "a likely gain, though the two ranges overlap",
  gain: "a clear gain, larger than the uncertainty of both maps",
};

/** Pass `area` (a district) to read the mean inside it; otherwise a 5 km circle around the point is read. */
export function BiomassHere({ lat, lon, place, area }: { lat: number; lon: number; place: string; area?: AoiGeometry }) {
  const [asked, setAsked] = useState(false);
  // false: the area is too large to read whole.
  const [data, setData] = useState<{ ha: number; years: BiomassYear[]; radiusKm?: number } | false | null | undefined>(undefined);
  useEffect(() => { setAsked(false); }, [lat, lon, area]);
  useEffect(() => {
    if (!asked) return;
    const controller = new AbortController();
    setData(undefined);
    const read = area
      ? fetchBiomassIn(area, controller.signal).then((d) => d ?? false)
      : fetchBiomassHere(lat, lon, 5, controller.signal).then((d) => ({ ha: d.circleHa, years: d.years, radiusKm: d.radiusKm }));
    read.then((d) => { if (!controller.signal.aborted) setData(d); }, () => { if (!controller.signal.aborted) setData(null); });
    return () => controller.abort();
  }, [asked, lat, lon, area]);
  if (!asked) return <button onClick={() => setAsked(true)} title={`Downloads up to ${area ? 20 : 10} MB of ESA biomass maps`}>{area ? `Tree biomass and carbon in this district since ${FIRST}` : `Biomass and carbon here since ${FIRST}`}</button>;
  if (data === undefined) return <p className="muted" role="status">Reading {BIOMASS_YEARS.length} years of biomass maps (up to {area ? 20 : 10} MB, {area ? "a minute" : "half a minute"} on a slow line)…</p>;
  if (data === false) return <p className="muted">This district is too large to read whole (over 400 by 400 km). Click a place in it for the biomass within 5 km.</p>;
  if (data === null) return <p className="muted">The biomass maps could not be read. <button className="link" onClick={() => { setAsked(false); }}>Try again</button></p>;
  const a = data.years[0]!, b = data.years.at(-1)!;
  const where = data.radiusKm ? `within ${data.radiusKm} km` : `in ${place}`;
  // The average of all years: single radar years are noisy over bare ground (Thar desert: 7 t/ha in 2010, 0 to 3 otherwise).
  if (data.years.reduce((sum, y) => sum + y.mean, 0) / data.years.length < 5) return <p className="muted">Almost no tree biomass {where}: under 5 tonnes a hectare on average from {a.year} to {LAST}.</p>;
  const co2 = (v: number) => v * data.ha * CARBON_FRACTION * CO2_PER_C;
  const jump = biomassJump(data.years);
  const change = jump
    ? `not a reliable trend: the maps rise ${Number.isFinite(jump.pct) ? `${jump.pct}% ` : "from nothing "}in one year (${jump.year - 1} to ${jump.year}), faster than trees grow over an area this size. Crops, wet soil or sand may be read as wood here`
    : VERDICT[biomassChange(a, b)];
  const pct = a.mean > 0 ? Math.round((b.mean / a.mean - 1) * 100) : null;
  const top = Math.max(...data.years.map((y) => y.mean + y.sd)) * 1.05;
  const x = (year: number) => ((year - FIRST) / (LAST - FIRST)) * W, py = (v: number) => H - (Math.max(0, v) / top) * H;
  // Two satellite generations, drawn apart: no maps exist for 2013 and 2014.
  const eras = [data.years.filter((y) => y.year <= 2012), data.years.filter((y) => y.year >= 2015)];
  const line = (pts: [number, number][]) => pts.map(([px, v]) => `${px.toFixed(1)},${py(v).toFixed(1)}`).join(" ");
  const csv = () => [
    data.radiusKm ? `# Above-ground tree biomass within ${data.radiusKm} km of ${place} (${lat.toFixed(4)}, ${lon.toFixed(4)})` : `# Above-ground tree biomass in ${place} (${Math.round(data.ha).toLocaleString("en")} ha; FAO GAUL 2024 outline)`,
    "# Source: ESA Biomass Climate Change Initiative, above-ground biomass v7.0 (CEDA, 2026), 1 km summary; mean of the pixels whose centres are inside",
    "# No maps for 2013 and 2014; different satellites before and after. Uncertainty: mean pixel standard deviation",
    ...(a.year > FIRST ? [`# The ${FIRST} map has no data here`] : []),
    ...(jump ? [`# Caution: ${change}`] : []),
    ...(jump ? [] : [`# CO2 equivalent = biomass x ${CARBON_FRACTION} (IPCC 2006) x 44/12, above ground only`]),
    `year,biomass_t_per_ha,uncertainty_t_per_ha${jump ? "" : ",co2e_t"}`,
    ...data.years.map((y) => `${y.year},${y.mean.toFixed(1)},${y.sd.toFixed(1)}${jump ? "" : `,${co2(y.mean).toFixed(0)}`}`),
  ].join("\n") + "\n";
  return (
    <div className="air-here">
      <p>
        <strong>{jump ? "The maps show" : `Trees ${data.radiusKm ? "here" : "in this district"} held`} {Math.round(b.mean)} ± {Math.round(b.sd)} tonnes of wood a hectare in {LAST}</strong>
        <br /><span className="muted">{jump ? "Too unreliable here to add up the CO₂" : `About ${tonnes(co2(b.mean))} of CO₂ ${where}, above ground`}</span>
      </p>
      <p className="air-advice">
        {a.year} to {LAST}: {Math.round(a.mean)} to {Math.round(b.mean)} t/ha{pct !== null && pct !== 0 && ` (${pct > 0 ? "+" : "−"}${Math.abs(pct)}%)`}, {change}.
      </p>
      <figure className="wind-chart" aria-label={`Tree biomass each year: ${Math.round(a.mean)} tonnes a hectare in ${a.year}, ${Math.round(b.mean)} in ${LAST}`}>
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" preserveAspectRatio="none" aria-hidden="true">
          {eras.map((e) => (
            <g key={e[0]!.year}>
              <polygon className="spread" points={line([...e.map((y): [number, number] => [x(y.year), y.mean + y.sd]), ...[...e].reverse().map((y): [number, number] => [x(y.year), y.mean - y.sd])])} />
              <polyline className="speed" points={line(e.map((y): [number, number] => [x(y.year), y.mean]))} />
            </g>
          ))}
        </svg>
        <figcaption className="muted">Tonnes of wood a hectare, {FIRST} (left) to {LAST} (right), scale from 0 to {Math.round(top)}. The shaded band is the uncertainty; the gap is 2013 and 2014.{a.year > FIRST && ` The ${FIRST} map has no data here, so it is left out.`}</figcaption>
      </figure>
      <p className="muted">ESA Climate Change Initiative biomass maps, v7, at 1 km. Radar sees large losses and slow trends; small clearings are averaged away, {data.radiusKm ? "so use the loss count above for those" : "so click a place for the loss count there"}. Satellites changed between 2012 and 2015, so a step there may not be real.</p>
      {/* The link opens the forest card at this point; the biomass stays one press away, as it downloads up to 10 MB. */}
      {data.radiusKm && <ShareCard card="forest" lat={lat} lon={lon} title={`Tree biomass near ${place}`}
        text={`${place}: ${jump ? "the maps show" : "trees held"} ${Math.round(b.mean)} ± ${Math.round(b.sd)} t of wood a hectare in ${LAST}${jump ? "" : `, about ${tonnes(co2(b.mean))} of CO2 ${where}`}; ${a.year} to ${LAST}: ${Math.round(a.mean)} to ${Math.round(b.mean)} t/ha, ${change}`} />}
      <button onClick={() => downloadText(`earthsift-biomass-${data.radiusKm ? `${lat.toFixed(2)}_${lon.toFixed(2)}` : place.replace(/[^\w-]+/g, "_")}.csv`, "text/csv", csv())}>Download biomass by year (CSV)</button>
    </div>
  );
}
