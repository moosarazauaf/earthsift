/**
 * The air at one place, now and for the next 5 days hour by hour, from the
 * CAMS atmosphere model through Open-Meteo (keyless, CORS). Regional air at
 * about 40 km, not a street-level reading.
 */
import { getJson } from "../news/weather";
import { WHO_PM25_DAY, aqiBand } from "./air";

export interface AirHourly { time: string; aqi: number; pm25: number }
export interface AirPoint { hours: AirHourly[]; now: string }

/** Complete hours from the reply, and "now" as a local "YYYY-MM-DDTHH" from its UTC offset. */
export function parseAirPoint(body: unknown, nowMs = Date.now()): AirPoint {
  const b = body as { utc_offset_seconds?: number; hourly?: { time?: unknown[]; us_aqi?: unknown[]; pm2_5?: unknown[] } } | null;
  const hours: AirHourly[] = [];
  b?.hourly?.time?.forEach((time, i) => {
    const aqi = b.hourly?.us_aqi?.[i], pm25 = b.hourly?.pm2_5?.[i];
    if (typeof time === "string" && typeof aqi === "number" && typeof pm25 === "number") hours.push({ time, aqi, pm25 });
  });
  return { hours, now: new Date(nowMs + (b?.utc_offset_seconds ?? 0) * 1000).toISOString().slice(0, 13) };
}

export async function fetchAirPoint(lat: number, lon: number): Promise<AirPoint> {
  return parseAirPoint(await getJson(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat.toFixed(3)}&longitude=${lon.toFixed(3)}&hourly=us_aqi,pm2_5&forecast_days=5&timezone=auto`));
}

/** Each day's mean PM2.5 against the WHO 24-hour guideline, its peak AQI and its cleanest waking hour (6:00 to 21:00). */
export function airDays(hours: AirHourly[]): { date: string; pm25: number; overWho: number; peak: AirHourly; cleanest: AirHourly }[] {
  const byDay = new Map<string, AirHourly[]>();
  for (const h of hours) byDay.set(h.time.slice(0, 10), [...(byDay.get(h.time.slice(0, 10)) ?? []), h]);
  return [...byDay].filter(([, hs]) => hs.length >= 18).map(([date, hs]) => {
    const pm25 = hs.reduce((a, h) => a + h.pm25, 0) / hs.length;
    const awake = hs.filter((h) => { const hour = Number(h.time.slice(11, 13)); return hour >= 6 && hour <= 21; });
    return { date, pm25, overWho: pm25 / WHO_PM25_DAY, peak: hs.reduce((a, h) => (h.aqi > a.aqi ? h : a)), cleanest: (awake.length ? awake : hs).reduce((a, h) => (h.aqi < a.aqi ? h : a)) };
  });
}

/** What the US EPA advises the general public for an AQI band, in one sentence. */
export function airAdvice(aqi: number): string {
  if (aqi <= 50) return "Good air: no need to change plans.";
  if (aqi <= 100) return "Acceptable for most people; unusually sensitive people may want to take it easier outdoors.";
  if (aqi <= 150) return "Children, older people and anyone with asthma or heart or lung disease should cut down long or heavy effort outdoors.";
  if (aqi <= 200) return "Everyone should cut down long or heavy effort outdoors; sensitive groups should avoid it. Keep windows shut in the worst hours.";
  if (aqi <= 300) return "Very unhealthy: everyone should avoid heavy effort outdoors, and sensitive groups should stay indoors. A well-fitted N95 mask helps if you must go out.";
  return "Hazardous: everyone should stay indoors with windows shut, and avoid all effort outdoors.";
}

/** The hours as CSV with the source and the band of each hour. */
export function airCsv(hours: AirHourly[], lat: number, lon: number, place: string): string {
  const head = [`# Air quality forecast at ${place} (${lat.toFixed(3)}, ${lon.toFixed(3)}), local time`, "# Source: CAMS via Open-Meteo (CC BY 4.0), about 40 km grid, via Earthsift", "time,us_aqi,pm2_5_ugm3,band"];
  return [...head, ...hours.map((h) => `${h.time},${h.aqi},${h.pm25},${aqiBand(h.aqi).label}`)].join("\n") + "\n";
}
