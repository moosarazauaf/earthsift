/** Fog at a clicked place: visibility now and what it means for the road, the foggy spells of the next 3 days, and the hours as CSV. */
import { useEffect, useState } from "react";

import { downloadText } from "../analysis/download";
import { ShareCard } from "./share";
import { FOG_ADVICE, FOG_COLOUR, type FogPoint, dayName, fetchFogPoint, fogLevel, fogSpells, visibilityText } from "../area/fog";

const W = 300, H = 72, TOP = 5000, MARKS = [200, 500, 1000];

export function FogHere({ lat, lon, place }: { lat: number; lon: number; place: string }) {
  const [fog, setFog] = useState<FogPoint | null | undefined>(undefined);
  useEffect(() => {
    let live = true;
    setFog(undefined);
    fetchFogPoint(lat, lon).then((f) => { if (live) setFog(f.hours.length ? f : null); }, () => { if (live) setFog(null); });
    return () => { live = false; };
  }, [lat, lon]);
  if (fog === undefined) return <p className="muted" role="status">Reading the visibility…</p>;
  if (fog === null) return <p className="muted">The visibility forecast could not be read here. Try again in a moment.</p>;
  const now = fog.hours.find((h) => h.time.slice(0, 13) === fog.now) ?? fog.hours[0]!;
  const level = fogLevel(now.vis);
  const spells = fogSpells(fog.hours, fog.now);
  // Visibility on a square-root scale, capped at 5 km, so the fog end of the range gets the room.
  const x = (i: number) => (i / (fog.hours.length - 1)) * W, y = (v: number) => H - Math.sqrt(Math.min(v, TOP) / TOP) * (H - 4);
  const line = fog.hours.map((h, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(h.vis).toFixed(1)}`).join("");
  const nowX = x(Math.max(0, fog.hours.indexOf(now)));
  const csv = () => [
    `# Visibility forecast at ${place} (${lat.toFixed(3)}, ${lon.toFixed(3)}), local time`,
    "# Source: weather models via Open-Meteo (CC BY 4.0), via Earthsift; fog classes after the India Meteorological Department",
    "time,visibility_m,relative_humidity_pct,fog",
    ...fog.hours.map((h) => `${h.time},${h.vis},${h.humidity ?? ""},${fogLevel(h.vis)}`),
  ].join("\n") + "\n";
  return (
    <div className="air-here fog-here">
      <div className="air-now">
        <span className="aqi-chip" style={{ background: FOG_COLOUR[level] }}>{visibilityText(now.vis)}</span>
        <p>
          <strong>{level === "clear" ? "No fog now" : `${level[0]!.toUpperCase()}${level.slice(1)} fog now`}</strong>
          <br /><span className="muted">Visibility about {visibilityText(now.vis)}{now.humidity !== null && <>, humidity {Math.round(now.humidity)}%</>} · {now.time.slice(11, 16)} local time</span>
        </p>
      </div>
      <p className="air-advice">{FOG_ADVICE[level]}</p>
      <figure className="wind-chart" aria-label={`Visibility for the next 3 days, hourly; lowest ${visibilityText(Math.min(...fog.hours.map((h) => h.vis)))}`}>
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" preserveAspectRatio="none" aria-hidden="true">
          {MARKS.map((m) => <line key={m} x1="0" x2={W} y1={y(m)} y2={y(m)} stroke={FOG_COLOUR[fogLevel(m - 1)]} strokeOpacity="0.7" strokeDasharray="2 3" vectorEffect="non-scaling-stroke" />)}
          <line x1={nowX} x2={nowX} y1="0" y2={H} className="grid" />
          <path d={line} className="speed" />
        </svg>
        <figcaption className="muted">Next 3 days, hourly visibility up to 5 km; dashed lines at 1 km (fog), 500 m and 200 m (dense fog).</figcaption>
      </figure>
      {spells.length ? (
        <ul className="air-days">
          {spells.slice(0, 6).map((s) => (
            <li key={s.start}>
              <span className="day">{dayName(s.start)}</span>
              <span className="aqi-dot" style={{ background: FOG_COLOUR[fogLevel(s.worst.vis)] }} aria-hidden="true" />
              <span>fog {s.start.slice(11, 16)} to {s.end.slice(11, 13)}:59 · {fogLevel(s.worst.vis)}, down to {visibilityText(s.worst.vis)} at {s.worst.time.slice(11, 16)}</span>
            </li>
          ))}
        </ul>
      ) : <p className="muted">No fog (visibility under 1 km) in the forecast for the next 3 days.</p>}
      <p className="muted">Modelled visibility through Open-Meteo: fog forms and clears over a few hundred metres and is hard to forecast, so treat this as a guide and check motorway police and airport updates before you travel.</p>
      <ShareCard card="fog" lat={lat} lon={lon} title={`Fog at ${place}`}
        text={`${place}: ${level === "clear" ? "no fog now" : `${level} fog now`}, visibility about ${visibilityText(now.vis)}${spells[0] ? `; fog ${dayName(spells[0].start)} ${spells[0].start.slice(11, 16)} to ${spells[0].end.slice(11, 13)}:59, down to ${visibilityText(spells[0].worst.vis)}` : "; no fog in the next 3 days"}`} />
      <button onClick={() => downloadText(`earthsift-visibility-${lat.toFixed(2)}_${lon.toFixed(2)}.csv`, "text/csv", csv())}>Download hourly visibility (CSV)</button>
    </div>
  );
}
