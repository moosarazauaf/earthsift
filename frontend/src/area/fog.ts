/**
 * Fog and visibility: now at about 480 major cities, and hour by hour for
 * 3 days at any place, from the forecast models through Open-Meteo (keyless).
 * Classes follow the India Meteorological Department's fog scale, used across
 * the Indo-Gangetic plain. Modelled visibility: fog is hard to forecast.
 */
import { getJson } from "../news/weather";

const FORECAST = "https://api.open-meteo.com/v1/forecast";

export type FogLevel = "very dense" | "dense" | "moderate" | "shallow" | "clear";
/** IMD fog classes by visibility in metres: below 50, 50–199, 200–499, 500–999, then clear. */
export function fogLevel(metres: number): FogLevel {
  if (metres < 50) return "very dense";
  if (metres < 200) return "dense";
  if (metres < 500) return "moderate";
  if (metres < 1000) return "shallow";
  return "clear";
}
export const FOG_COLOUR: Record<FogLevel, string> = { "very dense": "#f5f3ff", dense: "#c4b5fd", moderate: "#a5b4fc", shallow: "#93c5fd", clear: "#cbd5e1" };
export const FOG_ADVICE: Record<FogLevel, string> = {
  "very dense": "Very dense fog: avoid driving if you can. Motorways and airports often close at this level.",
  dense: "Dense fog: drive slowly on dipped headlights or fog lamps, keep a long gap, and expect motorway closures and flight delays.",
  moderate: "Moderate fog: slow down and use dipped headlights; some delays likely.",
  shallow: "Shallow fog or mist: take care on open roads, especially near rivers and canals.",
  clear: "No fog: visibility of a kilometre or more.",
};
export const visibilityText = (m: number) => (m >= 1000 ? `${(m / 1000).toFixed(m >= 10000 ? 0 : 1)} km` : `${Math.round(m)} m`);

export interface FogHour { time: string; vis: number; humidity: number | null }
export interface FogPoint { hours: FogHour[]; now: string }

export function parseFogPoint(body: unknown, nowMs = Date.now()): FogPoint {
  const b = body as { utc_offset_seconds?: number; hourly?: { time?: unknown[]; visibility?: unknown[]; relative_humidity_2m?: unknown[] } } | null;
  const hours: FogHour[] = [];
  b?.hourly?.time?.forEach((time, i) => {
    const vis = b.hourly?.visibility?.[i], rh = b.hourly?.relative_humidity_2m?.[i];
    if (typeof time === "string" && typeof vis === "number") hours.push({ time, vis, humidity: typeof rh === "number" ? rh : null });
  });
  return { hours, now: new Date(nowMs + (b?.utc_offset_seconds ?? 0) * 1000).toISOString().slice(0, 13) };
}

export async function fetchFogPoint(lat: number, lon: number): Promise<FogPoint> {
  return parseFogPoint(await getJson(`${FORECAST}?latitude=${lat.toFixed(3)}&longitude=${lon.toFixed(3)}&hourly=visibility,relative_humidity_2m&forecast_days=3&timezone=auto`));
}

/** The foggy spells (visibility under 1 km) from now on: when each starts and ends, and its worst hour. */
export function fogSpells(hours: FogHour[], now: string): { start: string; end: string; worst: FogHour }[] {
  const spells: { start: string; end: string; worst: FogHour }[] = [];
  let open: { start: string; end: string; worst: FogHour } | null = null;
  for (const h of hours.filter((x) => x.time.slice(0, 13) >= now)) {
    if (h.vis < 1000) {
      if (!open) spells.push((open = { start: h.time, end: h.time, worst: h }));
      open.end = h.time;
      if (h.vis < open.worst.vis) open.worst = h;
    } else open = null;
  }
  return spells;
}

export interface CityFog { name: string; country: string; lat: number; lon: number; vis: number; time: string }
type City = [name: string, country: string, lat: number, lon: number];

/** Visibility now at about 480 major cities, foggiest first; several cities go in each request. */
export async function fetchCityFog(): Promise<CityFog[]> {
  const cities = (await (await fetch(`${import.meta.env.BASE_URL}data/cities.json`)).json()) as City[];
  const batches = Array.from({ length: Math.ceil(cities.length / 100) }, (_, i) => cities.slice(i * 100, i * 100 + 100));
  const answers = await Promise.all(batches.map(async (batch) => {
    const body = await getJson(`${FORECAST}?latitude=${batch.map((c) => c[2]).join(",")}&longitude=${batch.map((c) => c[3]).join(",")}&current=visibility&timezone=GMT`);
    const bodies = (Array.isArray(body) ? body : [body]) as { current?: { visibility?: number; time?: string } }[];
    return batch.flatMap(([name, country, lat, lon], i) => {
      const c = bodies[i]?.current;
      return c && typeof c.visibility === "number" ? [{ name, country, lat, lon, vis: c.visibility, time: c.time ?? "" }] : [];
    });
  }));
  return answers.flat().sort((a, b) => a.vis - b.vis);
}

/** A My places warning when the next 2 days have dense fog (under 200 m). */
export function fogWarning(point: FogPoint): { kind: "fog"; dates: string[]; text: string } | null {
  const dense = fogSpells(point.hours, point.now).filter((s) => s.worst.vis < 200 && s.start.slice(0, 10) <= addDays(point.now.slice(0, 10), 1));
  if (!dense.length) return null;
  const s = dense[0]!;
  const when = `${dayName(s.start)} ${s.start.slice(11, 16)} to ${s.end.slice(11, 13)}:59`;
  return { kind: "fog", dates: [...new Set(dense.map((d) => d.start.slice(0, 10)))], text: `Dense fog: visibility down to about ${visibilityText(s.worst.vis)}, ${when} local time. Expect motorway closures and flight delays.` };
}
const addDays = (date: string, n: number) => new Date(Date.parse(`${date}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
export const dayName = (time: string) => new Date(`${time.slice(0, 10)}T12:00:00Z`).toLocaleDateString("en", { weekday: "short", timeZone: "UTC" });
