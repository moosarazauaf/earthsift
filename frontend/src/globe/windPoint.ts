/**
 * The wind at one place: now, and hour by hour for the next 7 days, from
 * Open-Meteo's best model for that place (keyless, CORS). Speeds in km/h,
 * direction as meteorologists give it: where the wind comes from.
 */
import { getJson } from "../news/weather";

export interface WindHour { time: string; speed: number; gust: number; dir: number }

/** Hours with all three values; anything missing or malformed is dropped. */
export function parseWindHours(body: unknown): WindHour[] {
  const h = (body as { hourly?: Record<string, unknown[]> } | null)?.hourly;
  if (!h || !Array.isArray(h.time)) return [];
  const out: WindHour[] = [];
  h.time.forEach((time, i) => {
    const speed = h.wind_speed_10m?.[i], gust = h.wind_gusts_10m?.[i], dir = h.wind_direction_10m?.[i];
    if (typeof time === "string" && typeof speed === "number" && typeof gust === "number" && typeof dir === "number") out.push({ time, speed, gust, dir });
  });
  return out;
}

export async function fetchWindHours(lat: number, lon: number): Promise<WindHour[]> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(3)}&longitude=${lon.toFixed(3)}&hourly=wind_speed_10m,wind_gusts_10m,wind_direction_10m&forecast_days=7&timezone=auto`;
  return parseWindHours(await getJson(url));
}

const POINTS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
/** The compass point a direction falls in: 0° and 359° are both "N". */
export const compass = (deg: number) => POINTS[Math.round((((deg % 360) + 360) % 360) / 45) % 8]!;

/** The Beaufort scale's name for a speed in km/h. */
export function beaufort(kmh: number): string {
  const top: [number, string][] = [[1, "Calm"], [6, "Light air"], [12, "Light breeze"], [20, "Gentle breeze"], [29, "Moderate breeze"], [39, "Fresh breeze"], [50, "Strong breeze"], [62, "Near gale"], [75, "Gale"], [89, "Strong gale"], [103, "Storm"], [118, "Violent storm"]];
  return top.find(([max]) => kmh < max)?.[1] ?? "Hurricane force";
}

/** Share of hours the wind came from each of the 8 compass points, N first; calm hours (under 1 km/h) are left out. */
export function rose(hours: WindHour[]): number[] {
  const counts = new Array<number>(8).fill(0);
  const moving = hours.filter((h) => h.speed >= 1);
  for (const h of moving) counts[POINTS.indexOf(compass(h.dir))]! += 1;
  return counts.map((c) => (moving.length ? c / moving.length : 0));
}

/** The hours as CSV, with the place, the source and the time zone in comment lines at the top. */
export function windCsv(hours: WindHour[], lat: number, lon: number, place: string): string {
  const head = [`# Wind at ${place} (${lat.toFixed(3)}, ${lon.toFixed(3)}), 10 m above ground, local time`, "# Source: Open-Meteo forecast (CC BY 4.0), via Earthsift", "time,wind_speed_kmh,wind_gust_kmh,wind_direction_deg,from"];
  return [...head, ...hours.map((h) => `${h.time},${h.speed},${h.gust},${h.dir},${compass(h.dir)}`)].join("\n") + "\n";
}
