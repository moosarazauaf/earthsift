/** A short briefing for a saved place: the weather and air now, and any warning for the week ahead. */
import { getJson } from "../news/weather";
import { aqiBand } from "./air";
import { type Warning, fetchOutlook, warnings } from "./outlook";
import { type River, fetchRiver } from "./river";
import { fetchFogPoint, fogWarning } from "./fog";

export interface Brief { tempC: number | null; windKmh: number | null; gustKmh: number | null; aqi: number | null; warnings: Warning[] }

/** Numbers from Open-Meteo's "current" block; anything missing stays null. */
export function parseCurrent(forecast: unknown, air: unknown): Pick<Brief, "tempC" | "windKmh" | "gustKmh" | "aqi"> {
  const c = (forecast as { current?: Record<string, unknown> } | null)?.current ?? {};
  const a = (air as { current?: Record<string, unknown> } | null)?.current ?? {};
  const n = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);
  return { tempC: n(c.temperature_2m), windKmh: n(c.wind_speed_10m), gustKmh: n(c.wind_gusts_10m), aqi: n(a.us_aqi) };
}

/** One line a person can read at a glance: "24 °C · wind 12 km/h, gusts 30 · AQI 246, very unhealthy". */
export function briefLine(b: Pick<Brief, "tempC" | "windKmh" | "gustKmh" | "aqi">): string {
  return [
    b.tempC !== null && `${Math.round(b.tempC)} °C`,
    b.windKmh !== null && `wind ${Math.round(b.windKmh)} km/h${b.gustKmh !== null ? `, gusts ${Math.round(b.gustKmh)}` : ""}`,
    b.aqi !== null && `AQI ${Math.round(b.aqi)}, ${aqiBand(b.aqi).label.toLowerCase()}`,
  ].filter(Boolean).join(" · ");
}

/** A warning when the nearest large river is forecast to reach its typical yearly peak in the next 30 days. */
export function riverWarning(r: River | null): Warning | null {
  if (!r) return null;
  const top = r.forecast.reduce((a, d) => (d.q > a.q ? d : a)), wettest = r.forecast.reduce((a, d) => (d.high > a.high ? d : a));
  const day = (date: string) => new Date(`${date}T12:00:00Z`).toLocaleDateString("en", { day: "numeric", month: "short", timeZone: "UTC" });
  const away = r.km >= 1 ? `, ${Math.round(r.km)} km away,` : "";
  const peak = `its typical yearly peak (${Math.round(r.yearlyPeak).toLocaleString("en")} m³/s)`;
  if (top.q >= r.yearlyPeak) return { kind: "river", dates: [top.date], text: `River flood peak: the river nearby${away} is forecast to reach ${peak} around ${day(top.date)}. Follow your national flood forecasting service.` };
  if (wettest.high >= r.yearlyPeak) return { kind: "river", dates: [wettest.date], text: `River worth watching: the wettest forecast runs take the river nearby${away} to ${peak} around ${day(wettest.date)}.` };
  return null;
}

export async function fetchBrief(lat: number, lon: number): Promise<Brief> {
  const where = `latitude=${lat.toFixed(3)}&longitude=${lon.toFixed(3)}`;
  const [forecast, air, outlook, nearby, fog] = await Promise.allSettled([
    getJson(`https://api.open-meteo.com/v1/forecast?${where}&current=temperature_2m,wind_speed_10m,wind_gusts_10m`),
    getJson(`https://air-quality-api.open-meteo.com/v1/air-quality?${where}&current=us_aqi`),
    fetchOutlook(lat, lon),
    fetchRiver(lat, lon),
    fetchFogPoint(lat, lon),
  ]);
  const foggy = fog.status === "fulfilled" ? fogWarning(fog.value) : null;
  const river = nearby.status === "fulfilled" ? riverWarning(nearby.value) : null;
  const now = parseCurrent(forecast.status === "fulfilled" ? forecast.value : null, air.status === "fulfilled" ? air.value : null);
  if (forecast.status === "rejected" && air.status === "rejected" && outlook.status === "rejected") throw new Error("No weather could be read for this place.");
  return { ...now, warnings: [...(outlook.status === "fulfilled" ? warnings(outlook.value.days) : []), ...(foggy ? [foggy] : []), ...(river ? [river] : [])] };
}
