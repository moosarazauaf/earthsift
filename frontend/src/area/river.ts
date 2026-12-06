/**
 * River flow at a clicked place: the largest river within about 10 km, its
 * flow now and for the next 30 days from the GloFAS flood model (about 5 km,
 * through Open-Meteo, keyless), set against what is usual there for the time
 * of year since 1997. Modelled flow, not a gauge reading or a flood warning.
 */
import { getJson } from "../news/weather";

const API = "https://flood-api.open-meteo.com/v1/flood";
/** Below this flow (m³/s) at every nearby cell there is no river worth describing. */
export const MIN_FLOW = 1;

export interface FlowDay { date: string; q: number }
export interface ForecastDay { date: string; q: number; low: number; high: number }
export interface Usual { p10: number; p50: number; p90: number }
export interface River {
  lat: number; lon: number; km: number;
  history: FlowDay[]; forecast: ForecastDay[];
  usualNow: Usual; yearlyPeak: number; record: FlowDay; from: string;
}

const nums = (a: unknown): (number | null)[] => (Array.isArray(a) ? a.map((v) => (typeof v === "number" ? v : null)) : []);
const quantile = (sorted: number[], p: number) => sorted[Math.min(sorted.length - 1, Math.max(0, Math.round(p * (sorted.length - 1))))]!;
const dayOfYear = (date: string) => Math.floor((Date.parse(`${date}T00:00:00Z`) - Date.parse(`${date.slice(0, 4)}-01-01T00:00:00Z`)) / 86400000);
const kmBetween = (lat1: number, lon1: number, lat2: number, lon2: number) =>
  Math.hypot((lat2 - lat1) * 111.2, (lon2 - lon1) * 111.2 * Math.cos((lat1 * Math.PI) / 180));

/** Usual flow for a date: the 10th, 50th and 90th percentile of all earlier years within a week of that day of the year. */
export function usualFor(history: FlowDay[], date: string): Usual | null {
  const doy = dayOfYear(date), year = date.slice(0, 4);
  const same = history.filter((d) => { if (d.date.slice(0, 4) >= year) return false; const gap = Math.abs(dayOfYear(d.date) - doy); return Math.min(gap, 365 - gap) <= 7; })
    .map((d) => d.q).sort((a, b) => a - b);
  return same.length >= 30 ? { p10: quantile(same, 0.1), p50: quantile(same, 0.5), p90: quantile(same, 0.9) } : null;
}

/** The typical yearly peak (median of each complete year's highest flow, roughly the 2-year flood) and the highest day on record. */
export function peaks(history: FlowDay[]): { yearlyPeak: number; record: FlowDay } {
  const byYear = new Map<string, number>(), count = new Map<string, number>();
  let record = history[0]!;
  for (const d of history) {
    const y = d.date.slice(0, 4);
    byYear.set(y, Math.max(byYear.get(y) ?? 0, d.q)); count.set(y, (count.get(y) ?? 0) + 1);
    if (d.q > record.q) record = d;
  }
  const full = [...byYear].filter(([y]) => count.get(y)! >= 330).map(([, q]) => q).sort((a, b) => a - b);
  return { yearlyPeak: full.length ? quantile(full, 0.5) : record.q, record };
}

/** How today's flow compares with the usual for the time of year, in words. */
export function flowWords(q: number, usual: Usual): { word: string; level: "high" | "above" | "normal" | "below" } {
  if (q > usual.p90 * 1.5) return { word: "Far above usual for the time of year", level: "high" };
  if (q > usual.p90) return { word: "Above usual for the time of year (top 10%)", level: "above" };
  if (q < usual.p10) return { word: "Below usual for the time of year (bottom 10%)", level: "below" };
  return { word: "Usual for the time of year", level: "normal" };
}

/** Find the river: the 5 × 5 cells of the 0.05° flood grid around the click, highest mean flow over the past month. */
export function pickCell(body: unknown): { lat: number; lon: number; q: number } | null {
  const cells = (Array.isArray(body) ? body : [body]) as { latitude?: number; longitude?: number; daily?: { river_discharge?: unknown } }[];
  let best: { lat: number; lon: number; q: number } | null = null;
  for (const c of cells) {
    const qs = nums(c?.daily?.river_discharge).filter((v): v is number => v !== null);
    const q = qs.length ? qs.reduce((a, v) => a + v, 0) / qs.length : 0;
    if (typeof c?.latitude === "number" && typeof c.longitude === "number" && (!best || q > best.q)) best = { lat: c.latitude, lon: c.longitude, q };
  }
  return best && best.q >= MIN_FLOW ? best : null;
}

export function parseHistory(body: unknown): FlowDay[] {
  const d = (body as { daily?: { time?: unknown[]; river_discharge?: unknown } } | null)?.daily;
  const q = nums(d?.river_discharge);
  return (d?.time ?? []).flatMap((t, i) => (typeof t === "string" && q[i] != null ? [{ date: t, q: q[i]! }] : []));
}

export function parseForecast(body: unknown): ForecastDay[] {
  const d = (body as { daily?: Record<string, unknown> } | null)?.daily;
  const q = nums(d?.river_discharge_median), low = nums(d?.river_discharge_min), high = nums(d?.river_discharge_max);
  return ((d?.time as unknown[]) ?? []).flatMap((t, i) => (typeof t === "string" && q[i] != null ? [{ date: t, q: q[i]!, low: low[i] ?? q[i]!, high: high[i] ?? q[i]! }] : []));
}

/** null when there is no flowing river within about 10 km. */
export async function fetchRiver(lat: number, lon: number): Promise<River | null> {
  const lats: string[] = [], lons: string[] = [];
  for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { lats.push((lat + i * 0.05).toFixed(3)); lons.push((lon + j * 0.05).toFixed(3)); }
  const cell = pickCell(await getJson(`${API}?latitude=${lats.join(",")}&longitude=${lons.join(",")}&daily=river_discharge&past_days=31&forecast_days=1`));
  if (!cell) return null;
  const at = `latitude=${cell.lat.toFixed(4)}&longitude=${cell.lon.toFixed(4)}`;
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  const [past, next] = await Promise.all([
    getJson(`${API}?${at}&daily=river_discharge&start_date=1997-01-01&end_date=${yesterday}`),
    getJson(`${API}?${at}&daily=river_discharge_median,river_discharge_min,river_discharge_max&forecast_days=30`),
  ]);
  const history = parseHistory(past), forecast = parseForecast(next);
  const usualNow = forecast[0] && usualFor(history, forecast[0].date);
  if (!history.length || !forecast.length || !usualNow) throw new Error("The flood model has no record here.");
  return { lat: cell.lat, lon: cell.lon, km: kmBetween(lat, lon, cell.lat, cell.lon), history, forecast, usualNow, ...peaks(history), from: history[0]!.date.slice(0, 4) };
}

/** The last 60 days and the 30-day forecast as CSV, with the usual range for each day. */
export function riverCsv(r: River, place: string): string {
  const rows = [...r.history.slice(-60).map((d) => ({ ...d, low: "", high: "", kind: "model past" })), ...r.forecast.map((d) => ({ ...d, kind: "forecast median" }))];
  return [
    `# River flow near ${place}, flood model cell ${r.lat.toFixed(3)}, ${r.lon.toFixed(3)} (${r.km.toFixed(1)} km from the click)`,
    "# Source: GloFAS v4 via Open-Meteo (CC BY 4.0), about 5 km grid, modelled not gauged, via Earthsift",
    `# Typical yearly peak since ${r.from}: ${Math.round(r.yearlyPeak)} m3/s; highest on record ${Math.round(r.record.q)} m3/s on ${r.record.date}`,
    "date,kind,flow_m3s,forecast_low_m3s,forecast_high_m3s,usual_p10_m3s,usual_p50_m3s,usual_p90_m3s",
    ...rows.map((d) => { const u = usualFor(r.history, d.date); return [d.date, d.kind, d.q, d.low, d.high, u?.p10 ?? "", u?.p50 ?? "", u?.p90 ?? ""].join(","); }),
  ].join("\n") + "\n";
}
