/**
 * Cold and heat stress: the "feels like" temperature (air temperature with
 * wind chill and humidity) now at about 480 cities, and hour by hour for 7
 * days at any place, from the forecast models through Open-Meteo (keyless).
 * Heat bands follow the US Weather Service's heat index, cold bands
 * Environment Canada's wind chill risk; both in °C.
 */
import { getJson } from "../news/weather";
import { COLD_FEELS_C, HEAT_FEELS_C } from "./outlook";

const FORECAST = "https://api.open-meteo.com/v1/forecast";

export type Stress = "extreme heat" | "danger heat" | "heat" | "warm" | "comfortable" | "chilly" | "cold" | "severe cold" | "extreme cold";
export function stressOf(feels: number): Stress {
  if (feels >= 52) return "extreme heat";
  if (feels >= HEAT_FEELS_C) return "danger heat";
  if (feels >= 32) return "heat";
  if (feels >= 27) return "warm";
  if (feels >= 10) return "comfortable";
  if (feels >= 0) return "chilly";
  if (feels > COLD_FEELS_C) return "cold";
  if (feels > -28) return "severe cold";
  return "extreme cold";
}
export const STRESS: Record<Stress, { label: string; colour: string; advice: string }> = {
  "extreme heat": { label: "Extreme danger from heat", colour: "#ff3b5c", advice: "Heat stroke is highly likely. Stay in the coolest place you can, drink water often, and check on older people, babies and anyone ill. Stop all work in the sun." },
  "danger heat": { label: "Dangerous heat", colour: "#ff7a45", advice: "Heat exhaustion and heat stroke are likely with long exposure or hard work. Rest in shade in the hottest hours, drink water before you are thirsty, and never leave anyone in a parked car." },
  heat: { label: "Very hot", colour: "#ffa94d", advice: "Heat cramps and exhaustion are possible with long exposure. Take breaks in the shade, drink water and wear light, loose clothes." },
  warm: { label: "Warm", colour: "#ffd166", advice: "Fatigue is possible with long exposure or hard work outdoors. Drink water and rest in the shade now and then." },
  comfortable: { label: "Comfortable", colour: "#9ae6b4", advice: "No heat or cold stress for most people." },
  chilly: { label: "Chilly", colour: "#a5d8ff", advice: "Dress in layers, and keep babies and older people warm at night, when homes without heating get cold." },
  cold: { label: "Cold", colour: "#74c0fc", advice: "Wear a hat, gloves and layers outdoors. Keep homes warm but ventilated: never heat a closed room with a gas heater or charcoal." },
  "severe cold": { label: "Severe cold", colour: "#4dabf7", advice: "Exposed skin can get frostbite with long exposure. Cover skin, stay dry, limit time outdoors, and watch for shivering and confusion, the first signs of hypothermia." },
  "extreme cold": { label: "Extreme cold", colour: "#d0bfff", advice: "Exposed skin can freeze in 10 to 30 minutes. Cover all skin, keep outdoor time short, and travel only if you must." },
};

export interface FeelsHour { time: string; temp: number; feels: number; wind: number | null; humidity: number | null }
export interface FeelsPoint { hours: FeelsHour[]; now: string }

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);

export function parseFeelsPoint(body: unknown, nowMs = Date.now()): FeelsPoint {
  const b = body as { utc_offset_seconds?: number; hourly?: Record<string, unknown[]> } | null;
  const h = b?.hourly ?? {};
  const hours: FeelsHour[] = [];
  (h.time ?? []).forEach((time, i) => {
    const temp = num(h.temperature_2m?.[i]), feels = num(h.apparent_temperature?.[i]);
    if (typeof time === "string" && temp !== null && feels !== null) hours.push({ time, temp, feels, wind: num(h.wind_speed_10m?.[i]), humidity: num(h.relative_humidity_2m?.[i]) });
  });
  return { hours, now: new Date(nowMs + (b?.utc_offset_seconds ?? 0) * 1000).toISOString().slice(0, 13) };
}

export async function fetchFeelsPoint(lat: number, lon: number): Promise<FeelsPoint> {
  return parseFeelsPoint(await getJson(`${FORECAST}?latitude=${lat.toFixed(3)}&longitude=${lon.toFixed(3)}&hourly=temperature_2m,apparent_temperature,wind_speed_10m,relative_humidity_2m&forecast_days=7&timezone=auto`));
}

/** Each full day's coldest and hottest "feels like" hour. */
export function feelsDays(hours: FeelsHour[]): { date: string; coldest: FeelsHour; hottest: FeelsHour }[] {
  const byDay = new Map<string, FeelsHour[]>();
  for (const h of hours) byDay.set(h.time.slice(0, 10), [...(byDay.get(h.time.slice(0, 10)) ?? []), h]);
  return [...byDay].filter(([, hs]) => hs.length >= 18).map(([date, hs]) => ({
    date,
    coldest: hs.reduce((a, h) => (h.feels < a.feels ? h : a)),
    hottest: hs.reduce((a, h) => (h.feels > a.feels ? h : a)),
  }));
}

export interface CityFeels { name: string; country: string; lat: number; lon: number; temp: number; feels: number }
type City = [name: string, country: string, lat: number, lon: number];

/** "Feels like" now at about 480 major cities, hottest first; several cities go in each request. */
export async function fetchCityFeels(): Promise<CityFeels[]> {
  const cities = (await (await fetch(`${import.meta.env.BASE_URL}data/cities.json`)).json()) as City[];
  const batches = Array.from({ length: Math.ceil(cities.length / 100) }, (_, i) => cities.slice(i * 100, i * 100 + 100));
  const answers = await Promise.all(batches.map(async (batch) => {
    const body = await getJson(`${FORECAST}?latitude=${batch.map((c) => c[2]).join(",")}&longitude=${batch.map((c) => c[3]).join(",")}&current=temperature_2m,apparent_temperature&timezone=GMT`);
    const bodies = (Array.isArray(body) ? body : [body]) as { current?: { temperature_2m?: unknown; apparent_temperature?: unknown } }[];
    return batch.flatMap(([name, country, lat, lon], i) => {
      const temp = num(bodies[i]?.current?.temperature_2m), feels = num(bodies[i]?.current?.apparent_temperature);
      return temp !== null && feels !== null ? [{ name, country, lat, lon, temp, feels }] : [];
    });
  }));
  return answers.flat().sort((a, b) => b.feels - a.feels);
}
