/** The air at a clicked place: AQI now and what it means, the next 5 days, the cleanest hours, and the numbers to download. */
import { useEffect, useState } from "react";

import { downloadText } from "../analysis/download";
import { ShareCard } from "./share";
import { WHO_PM25_DAY, aqiBand } from "../area/air";
import { type AirPoint, airAdvice, airCsv, airDays, fetchAirPoint } from "../area/airPoint";
import { cleanestWindow } from "../area/outlook";

const W = 300, H = 72, BANDS = [50, 100, 150, 200, 300];
const dayName = (date: string) => `${new Date(`${date}T12:00:00`).toLocaleDateString("en", { weekday: "short" })} ${Number(date.slice(8, 10))}`;

export function AirHere({ lat, lon, place }: { lat: number; lon: number; place: string }) {
  const [air, setAir] = useState<AirPoint | null | undefined>(undefined);
  useEffect(() => {
    let live = true;
    setAir(undefined);
    fetchAirPoint(lat, lon).then((a) => { if (live) setAir(a.hours.length ? a : null); }, () => { if (live) setAir(null); });
    return () => { live = false; };
  }, [lat, lon]);
  if (air === undefined) return <p className="muted" role="status">Reading the air…</p>;
  if (air === null) return <p className="muted">The air forecast could not be read here. Try again in a moment.</p>;
  const now = air.hours.find((h) => h.time.slice(0, 13) === air.now) ?? air.hours[0]!;
  const band = aqiBand(now.aqi);
  const days = airDays(air.hours);
  const window = cleanestWindow(air.hours, air.now);
  const top = Math.max(...air.hours.map((h) => h.aqi), 160);
  const x = (i: number) => (i / (air.hours.length - 1)) * W, y = (v: number) => H - (Math.min(v, top) / top) * (H - 4);
  const line = air.hours.map((h, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(h.aqi).toFixed(1)}`).join("");
  const nowX = x(Math.max(0, air.hours.indexOf(now)));
  return (
    <div className="air-here">
      <div className="air-now">
        <span className="aqi-chip" style={{ background: band.colour }}>{Math.round(now.aqi)}</span>
        <p>
          <strong>US AQI {Math.round(now.aqi)}: {band.label}</strong>
          <br /><span className="muted">PM2.5 {Math.round(now.pm25)} µg/m³, {(now.pm25 / WHO_PM25_DAY).toFixed(1)} times the WHO daily guideline · {now.time.slice(11, 16)} local time</span>
        </p>
      </div>
      <p className="air-advice">{airAdvice(now.aqi)}</p>
      {window && window.worst.aqi > 100 && window.aqi <= window.worst.aqi * 0.75 && (
        <p className="muted">Cleanest hours in the next day: <strong>{window.start.slice(11, 16)} to {window.end}</strong> (AQI about {window.aqi}); worst around {window.worst.time.slice(11, 16)} (AQI {Math.round(window.worst.aqi)}). Go out, exercise or air rooms in the clean hours.</p>
      )}
      <figure className="wind-chart" aria-label={`US AQI for the next 5 days, hourly; highest ${Math.round(Math.max(...air.hours.map((h) => h.aqi)))}`}>
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" preserveAspectRatio="none" aria-hidden="true">
          {BANDS.filter((b) => b < top).map((b) => <line key={b} x1="0" x2={W} y1={y(b)} y2={y(b)} stroke={aqiBand(b + 1).colour} strokeOpacity="0.5" strokeDasharray="2 3" vectorEffect="non-scaling-stroke" />)}
          <line x1={nowX} x2={nowX} y1="0" y2={H} className="grid" />
          <path d={line} className="speed" />
        </svg>
        <figcaption className="muted">Next 5 days, hourly US AQI; dashed lines mark the bands (100 moderate, 150 sensitive groups, 200 unhealthy, 300 very unhealthy).</figcaption>
      </figure>
      <ul className="air-days">
        {days.map((d) => (
          <li key={d.date}>
            <span className="day">{dayName(d.date)}</span>
            <span className="aqi-dot" style={{ background: aqiBand(d.peak.aqi).colour }} aria-hidden="true" />
            <span>peak {Math.round(d.peak.aqi)} at {d.peak.time.slice(11, 16)} · cleanest daytime {d.cleanest.time.slice(11, 16)} · PM2.5 {d.overWho.toFixed(1)}× WHO</span>
          </li>
        ))}
      </ul>
      <p className="muted">CAMS atmosphere model through Open-Meteo, about 40 km across: the air of the region, not one street, and not a health warning.</p>
      <ShareCard card="air" lat={lat} lon={lon} title={`Air quality at ${place}`} text={`${place}: US AQI ${Math.round(now.aqi)} now, ${band.label.toLowerCase()}; PM2.5 ${(now.pm25 / WHO_PM25_DAY).toFixed(1)} times the WHO daily guideline`} />
      <button onClick={() => downloadText(`earthsift-air-${lat.toFixed(2)}_${lon.toFixed(2)}.csv`, "text/csv", airCsv(air.hours, lat, lon, place))}>Download hourly air quality (CSV)</button>
    </div>
  );
}
