/**
 * "Rivers now": about 60 large rivers, each judged against its own usual flow
 * for the week (from public/data/rivers.json, made by scripts/make-rivers.ts)
 * and its typical yearly peak, with one GloFAS forecast request for all of them.
 */
import { getJson } from "../news/weather";
import { type FlowDay, type ForecastDay, flowWords, parseForecast } from "./river";

export interface Station {
  river: string; place: string; country: string; lat: number; lon: number;
  /** Usual flow for each week of the year: 10th, 50th and 90th percentile, m³/s. */
  weeks: [number, number, number][];
  yearlyPeak: number; record: FlowDay; from: string;
}
export type RiverLevel = "flood" | "watch" | "high" | "above" | "normal" | "below";
export interface RiverNow extends Station { q: number; level: RiverLevel; words: string; peak: ForecastDay }

export const LEVEL_ORDER: RiverLevel[] = ["flood", "watch", "high", "above", "normal", "below"];
/** Map colours (dusk neon family of the other markers). */
export const LEVEL_COLOUR: Record<RiverLevel, string> = { flood: "#ff3b5c", watch: "#ff9f1c", high: "#ffc93c", above: "#ffe58a", normal: "#38bdf8", below: "#94a3b8" };
export const LEVEL_LABEL: Record<RiverLevel, string> = {
  flood: "Forecast to reach its yearly peak", watch: "May reach its yearly peak", high: "Far above usual",
  above: "Above usual", normal: "Usual", below: "Below usual",
};

const day = (date: string) => new Date(`${date}T12:00:00Z`).toLocaleDateString("en", { day: "numeric", month: "short", timeZone: "UTC" });
export const weekOf = (date: string) =>
  Math.min(52, Math.floor((Date.parse(`${date}T00:00:00Z`) - Date.parse(`${date.slice(0, 4)}-01-01T00:00:00Z`)) / (7 * 86400000)));

/** Judge one river from its 30-day forecast: the flood signal first, then today's flow against the usual for the week. */
export function judge(station: Station, days: ForecastDay[]): RiverNow | null {
  if (!days.length) return null;
  const today = days[0]!, top = days.reduce((a, d) => (d.q > a.q ? d : a)), wettest = days.reduce((a, d) => (d.high > a.high ? d : a));
  const [p10, p50, p90] = station.weeks[weekOf(today.date)]!;
  if (top.q >= station.yearlyPeak) return { ...station, q: today.q, peak: top, level: "flood", words: `Forecast to reach its typical yearly peak (${Math.round(station.yearlyPeak).toLocaleString("en")} m³/s) around ${day(top.date)}` };
  if (wettest.high >= station.yearlyPeak) return { ...station, q: today.q, peak: wettest, level: "watch", words: `The wettest forecast runs reach its typical yearly peak around ${day(wettest.date)}` };
  const { word, level } = flowWords(today.q, { p10, p50, p90 });
  return { ...station, q: today.q, peak: top, level, words: word };
}

export async function fetchRiverWatch(): Promise<RiverNow[]> {
  const stations = (await (await fetch(`${import.meta.env.BASE_URL}data/rivers.json`)).json()) as Station[];
  const body = await getJson(`https://flood-api.open-meteo.com/v1/flood?latitude=${stations.map((s) => s.lat.toFixed(4)).join(",")}&longitude=${stations.map((s) => s.lon.toFixed(4)).join(",")}&daily=river_discharge_median,river_discharge_min,river_discharge_max&forecast_days=30`);
  const answers = Array.isArray(body) ? body : [body];
  return stations.flatMap((s, i) => { const r = judge(s, parseForecast(answers[i])); return r ? [r] : []; })
    .sort((a, b) => LEVEL_ORDER.indexOf(a.level) - LEVEL_ORDER.indexOf(b.level) || b.q / b.yearlyPeak - a.q / a.yearlyPeak);
}
