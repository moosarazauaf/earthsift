/** The wind at a clicked place: now, the next 7 days, where it blows from, and the numbers to download. */
import { useEffect, useState } from "react";

import { downloadText } from "../analysis/download";
import { ShareCard } from "./share";
import { type WindHour, beaufort, compass, fetchWindHours, rose, windCsv } from "../globe/windPoint";

const W = 300, H = 72;

export function WindHere({ lat, lon, place }: { lat: number; lon: number; place: string }) {
  const [hours, setHours] = useState<WindHour[] | null | undefined>(undefined);
  useEffect(() => {
    let live = true;
    setHours(undefined);
    fetchWindHours(lat, lon).then((h) => { if (live) setHours(h.length ? h : null); }, () => { if (live) setHours(null); });
    return () => { live = false; };
  }, [lat, lon]);
  if (hours === undefined) return <p className="muted" role="status">Reading the wind…</p>;
  if (hours === null) return <p className="muted">The wind forecast could not be read here. Try again in a moment.</p>;
  const nowMs = Date.now();
  const now = hours.reduce((best, h) => (Math.abs(Date.parse(h.time) - nowMs) < Math.abs(Date.parse(best.time) - nowMs) ? h : best), hours[0]!);
  const top = Math.max(...hours.map((h) => h.gust), 10);
  const peak = hours.reduce((a, h) => (h.gust > a.gust ? h : a), hours[0]!);
  const x = (i: number) => (i / (hours.length - 1)) * W, y = (v: number) => H - (v / top) * (H - 4);
  const line = (k: "speed" | "gust") => hours.map((h, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(h[k]).toFixed(1)}`).join("");
  const shares = rose(hours), most = Math.max(...shares, 0.01);
  const petal = (i: number) => {
    const r = 6 + (shares[i]! / most) * 26, a = ((i * 45 - 22.5) * Math.PI) / 180, b = ((i * 45 + 22.5) * Math.PI) / 180;
    return `M36 36L${36 + r * Math.sin(a)} ${36 - r * Math.cos(a)}A${r} ${r} 0 0 1 ${36 + r * Math.sin(b)} ${36 - r * Math.cos(b)}Z`;
  };
  return (
    <div className="wind-here">
      <div className="wind-now">
        <svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true" style={{ transform: `rotate(${now.dir + 180}deg)` }}>
          <path d="M12 2 18 20 12 16 6 20Z" fill="currentColor" />
        </svg>
        <p>
          <strong>{Math.round(now.speed)} km/h</strong> from the {compass(now.dir)} ({Math.round(now.dir)}°), gusts {Math.round(now.gust)} km/h
          <br /><span className="muted">{beaufort(now.speed)} · {(now.speed / 3.6).toFixed(1)} m/s · {now.time.slice(11, 16)} local time</span>
        </p>
      </div>
      <figure className="wind-chart" aria-label={`Wind speed and gusts for the next 7 days; strongest gust ${Math.round(peak.gust)} km/h on ${peak.time.slice(0, 10)}`}>
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" preserveAspectRatio="none" aria-hidden="true">
          {[0.25, 0.5, 0.75].map((f) => <line key={f} x1="0" x2={W} y1={H * f} y2={H * f} className="grid" />)}
          <path d={line("gust")} className="gust" />
          <path d={line("speed")} className="speed" />
        </svg>
        <figcaption className="muted">Next 7 days, hourly: <b className="k-speed">speed</b> and <b className="k-gust">gusts</b> (top of chart {Math.round(top)} km/h). Strongest gust {Math.round(peak.gust)} km/h, {peak.time.slice(0, 10)} {peak.time.slice(11, 16)}.</figcaption>
      </figure>
      <div className="wind-rose-row">
        <svg width="72" height="72" viewBox="0 0 72 72" role="img" aria-label={`Wind rose for the next 7 days: mostly from the ${compass(shares.indexOf(Math.max(...shares)) * 45)}`}>
          <circle cx="36" cy="36" r="32" className="ring" />
          {shares.map((_, i) => <path key={i} d={petal(i)} className="petal" />)}
          <text x="36" y="9" textAnchor="middle">N</text>
        </svg>
        <p className="muted">Wind rose, next 7 days: mostly from the <strong>{compass(shares.indexOf(Math.max(...shares)) * 45)}</strong>. Open-Meteo forecast for this spot (best available model, about 1 to 25 km across), 10 m above ground.</p>
      </div>
      <ShareCard card="wind" lat={lat} lon={lon} title={`Wind at ${place}`} text={`${place}: wind ${Math.round(now.speed)} km/h from the ${compass(now.dir)}, gusts ${Math.round(now.gust)} km/h`} />
      <button onClick={() => downloadText(`earthsift-wind-${lat.toFixed(2)}_${lon.toFixed(2)}.csv`, "text/csv", windCsv(hours, lat, lon, place))}>Download hourly wind data (CSV)</button>
    </div>
  );
}
