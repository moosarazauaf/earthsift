/** River flow at a clicked place: now against the usual for the time of year, the 30-day forecast, and the numbers to download. */
import { useEffect, useState } from "react";

import { downloadText } from "../analysis/download";
import { ShareCard } from "./share";
import { type River, fetchRiver, flowWords, riverCsv, usualFor } from "../area/river";

const W = 300, H = 80;
const fmt = (q: number) => (q >= 100 ? Math.round(q).toLocaleString("en") : q.toFixed(q >= 10 ? 0 : 1));
const day = (date: string) => new Date(`${date}T12:00:00`).toLocaleDateString("en", { day: "numeric", month: "short" });

export function RiverHere({ lat, lon, place }: { lat: number; lon: number; place: string }) {
  const [river, setRiver] = useState<River | null | "failed" | undefined>(undefined);
  useEffect(() => {
    let live = true;
    setRiver(undefined);
    fetchRiver(lat, lon).then((r) => { if (live) setRiver(r); }, () => { if (live) setRiver("failed"); });
    return () => { live = false; };
  }, [lat, lon]);
  if (river === undefined) return <p className="muted" role="status">Finding the river and reading its flow…</p>;
  if (river === "failed") return <p className="muted">The river flow could not be read here. Try again in a moment.</p>;
  if (river === null) return <p className="muted">No flowing river within about 10 km in the flood model. Click closer to a river.</p>;

  const now = river.forecast[0]!;
  const words = flowWords(now.q, river.usualNow);
  const top = river.forecast.reduce((a, d) => (d.q > a.q ? d : a));
  const wettest = river.forecast.reduce((a, d) => (d.high > a.high ? d : a));
  const past = river.history.slice(-60);
  const days = [...past.map((d) => ({ date: d.date, q: d.q, low: d.q, high: d.q })), ...river.forecast];
  const usual = days.map((d) => usualFor(river.history, d.date));
  const scale = Math.max(...days.map((d) => d.high), ...usual.map((u) => u?.p90 ?? 0)) * 1.1;
  const showPeak = river.yearlyPeak <= scale * 1.6;
  const topY = showPeak ? Math.max(scale, river.yearlyPeak * 1.08) : scale;
  const x = (i: number) => (i / (days.length - 1)) * W, y = (v: number) => H - (Math.min(v, topY) / topY) * (H - 4);
  const path = (pts: [number, number][]) => pts.map(([px, py], i) => `${i ? "L" : "M"}${px.toFixed(1)} ${py.toFixed(1)}`).join("");
  const band = (lo: (i: number) => number | null, hi: (i: number) => number | null) => {
    const idx = days.map((_, i) => i).filter((i) => lo(i) != null && hi(i) != null);
    return idx.length ? `${path(idx.map((i) => [x(i), y(hi(i)!)]))}${path(idx.reverse().map((i) => [x(i), y(lo(i)!)])).replace("M", "L")}Z` : "";
  };
  const split = past.length - 1;
  return (
    <div className="air-here river-here">
      <div className="air-now">
        <span className={`aqi-chip flow-${words.level}`}>{fmt(now.q)}</span>
        <p>
          <strong>{words.word}</strong>
          <br /><span className="muted">{fmt(now.q)} m³/s today; usually {fmt(river.usualNow.p10)} to {fmt(river.usualNow.p90)} m³/s in this week of the year (since {river.from}){river.km >= 1 && <> · river {river.km.toFixed(0)} km from this point</>}</span>
        </p>
      </div>
      <p className="air-advice">
        {top.q >= river.yearlyPeak
          ? <>The forecast reaches this river's typical yearly peak ({fmt(river.yearlyPeak)} m³/s) around <strong>{day(top.date)}</strong>. Follow your national flood forecasting service.</>
          : wettest.high >= river.yearlyPeak
            ? <>Most forecast runs stay below the typical yearly peak of {fmt(river.yearlyPeak)} m³/s, but the wettest reach it around <strong>{day(wettest.date)}</strong>. Worth watching.</>
            : <>The next 30 days stay below this river's typical yearly peak of {fmt(river.yearlyPeak)} m³/s; the forecast high is {fmt(top.q)} m³/s around {day(top.date)}.</>}
      </p>
      <figure className="wind-chart" aria-label={`River flow, the last 60 days and the 30-day forecast; usual range shaded; forecast high ${fmt(top.q)} cubic metres a second`}>
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" preserveAspectRatio="none" aria-hidden="true">
          <path d={band((i) => usual[i]?.p10 ?? null, (i) => usual[i]?.p90 ?? null)} className="usual" />
          <path d={band((i) => (i >= split ? days[i]!.low : null), (i) => (i >= split ? days[i]!.high : null))} className="spread" />
          {showPeak && <line x1="0" x2={W} y1={y(river.yearlyPeak)} y2={y(river.yearlyPeak)} className="peak" />}
          <line x1={x(split)} x2={x(split)} y1="0" y2={H} className="grid" />
          <path d={path(days.slice(0, split + 1).map((d, i) => [x(i), y(d.q)]))} className="speed" />
          <path d={path(days.slice(split).map((d, i) => [x(i + split), y(d.q)]))} className="speed forecast" />
        </svg>
        <figcaption className="muted">Last 60 days, then the 30-day forecast (dashed, with the spread of forecast runs). Grey: the usual range for each day{showPeak && "; red dashes: the typical yearly peak"}.</figcaption>
      </figure>
      <p className="muted">Highest on record since {river.from}: {fmt(river.record.q)} m³/s on {day(river.record.date)} {river.record.date.slice(0, 4)}. GloFAS flood model through Open-Meteo, about 5 km across: modelled flow, not a gauge reading, and not a flood warning.</p>
      <ShareCard card="river" lat={lat} lon={lon} title={`River flow near ${place}`}
        text={`${place}: river flow ${fmt(now.q)} m³/s today, ${words.word.toLowerCase()}; ${top.q >= river.yearlyPeak ? `forecast to reach its typical yearly peak around ${day(top.date)}` : `forecast high ${fmt(top.q)} m³/s around ${day(top.date)}`}`} />
      <button onClick={() => downloadText(`earthsift-river-${river.lat.toFixed(2)}_${river.lon.toFixed(2)}.csv`, "text/csv", riverCsv(river, place))}>Download river flow (CSV)</button>
    </div>
  );
}
