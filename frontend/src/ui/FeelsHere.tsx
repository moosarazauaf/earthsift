/** Cold and heat at a clicked place: "feels like" now and what to do about it, each day's coldest and hottest hour, and the hours as CSV. */
import { useEffect, useState } from "react";

import { downloadText } from "../analysis/download";
import { ShareCard } from "./share";
import { dayName } from "../area/outlook";
import { type FeelsPoint, STRESS, feelsDays, fetchFeelsPoint, stressOf } from "../area/thermal";

const W = 300, H = 72;
const deg = (c: number) => `${Math.round(c)} °C`;

export function FeelsHere({ lat, lon, place }: { lat: number; lon: number; place: string }) {
  const [data, setData] = useState<FeelsPoint | null | undefined>(undefined);
  useEffect(() => {
    let live = true;
    setData(undefined);
    fetchFeelsPoint(lat, lon).then((d) => { if (live) setData(d.hours.length ? d : null); }, () => { if (live) setData(null); });
    return () => { live = false; };
  }, [lat, lon]);
  if (data === undefined) return <p className="muted" role="status">Reading the temperature…</p>;
  if (data === null) return <p className="muted">The temperature forecast could not be read here. Try again in a moment.</p>;
  const now = data.hours.find((h) => h.time.slice(0, 13) === data.now) ?? data.hours[0]!;
  const stress = STRESS[stressOf(now.feels)];
  const days = feelsDays(data.hours);
  const lo = Math.min(...data.hours.map((h) => h.feels), 0) - 2, hi = Math.max(...data.hours.map((h) => h.feels), 20) + 2;
  const x = (i: number) => (i / (data.hours.length - 1)) * W, y = (v: number) => H - ((v - lo) / (hi - lo)) * (H - 4) - 2;
  const path = (key: "feels" | "temp") => data.hours.map((h, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(h[key]).toFixed(1)}`).join("");
  const nowX = x(Math.max(0, data.hours.indexOf(now)));
  // Lines at the thresholds the chart reaches: freezing, the severe-cold and dangerous-heat bands.
  const marks = [[0, "#74c0fc"], [-10, "#4dabf7"], [39, "#ff7a45"]].filter(([v]) => (v as number) > lo && (v as number) < hi) as [number, string][];
  const csv = () => [
    `# Temperature and feels-like forecast at ${place} (${lat.toFixed(3)}, ${lon.toFixed(3)}), local time`,
    "# Source: weather models via Open-Meteo (CC BY 4.0), via Earthsift",
    "time,temperature_c,feels_like_c,wind_kmh,relative_humidity_pct,stress",
    ...data.hours.map((h) => `${h.time},${h.temp},${h.feels},${h.wind ?? ""},${h.humidity ?? ""},${stressOf(h.feels)}`),
  ].join("\n") + "\n";
  return (
    <div className="air-here feels-here">
      <div className="air-now">
        <span className="aqi-chip" style={{ background: stress.colour }}>{deg(now.feels)}</span>
        <p>
          <strong>Feels like {deg(now.feels)}: {stress.label}</strong>
          <br /><span className="muted">Air {deg(now.temp)}{now.wind !== null && <>, wind {Math.round(now.wind)} km/h</>}{now.humidity !== null && <>, humidity {Math.round(now.humidity)}%</>} · {now.time.slice(11, 16)} local time</span>
        </p>
      </div>
      <p className="air-advice">{stress.advice}</p>
      <figure className="wind-chart" aria-label={`Feels-like temperature for the next 7 days, hourly, from ${deg(Math.min(...data.hours.map((h) => h.feels)))} to ${deg(Math.max(...data.hours.map((h) => h.feels)))}`}>
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" preserveAspectRatio="none" aria-hidden="true">
          {marks.map(([v, c]) => <line key={v} x1="0" x2={W} y1={y(v)} y2={y(v)} stroke={c} strokeOpacity="0.8" strokeDasharray="2 3" vectorEffect="non-scaling-stroke" />)}
          <line x1={nowX} x2={nowX} y1="0" y2={H} className="grid" />
          <path d={path("temp")} className="gust" />
          <path d={path("feels")} className="speed" />
        </svg>
        <figcaption className="muted">Next 7 days, hourly: feels like (solid) and air temperature (dashed); dotted lines at 0 °C{marks.some(([v]) => v === -10) && ", −10 °C (frostbite risk)"}{marks.some(([v]) => v === 39) && ", 39 °C (dangerous heat)"}.</figcaption>
      </figure>
      <ul className="air-days">
        {days.map((d) => (
          <li key={d.date}>
            <span className="day">{dayName(d.date).split(",")[0]} {Number(d.date.slice(8, 10))}</span>
            <span className="aqi-dot" style={{ background: STRESS[stressOf(Math.abs(d.coldest.feels - 18) > Math.abs(d.hottest.feels - 18) ? d.coldest.feels : d.hottest.feels)].colour }} aria-hidden="true" />
            <span>feels {deg(d.coldest.feels)} at {d.coldest.time.slice(11, 16)} to {deg(d.hottest.feels)} at {d.hottest.time.slice(11, 16)}</span>
          </li>
        ))}
      </ul>
      <p className="muted">"Feels like" adds wind chill and humidity to the air temperature. Weather models through Open-Meteo, for the open air: a cold house at night or a hot room under a tin roof can be worse.</p>
      <ShareCard card="feels" lat={lat} lon={lon} title={`Feels like at ${place}`} text={`${place}: feels like ${deg(now.feels)} now (${stress.label.toLowerCase()}), air ${deg(now.temp)}`} />
      <button onClick={() => downloadText(`earthsift-feels-like-${lat.toFixed(2)}_${lon.toFixed(2)}.csv`, "text/csv", csv())}>Download hourly temperature (CSV)</button>
    </div>
  );
}
