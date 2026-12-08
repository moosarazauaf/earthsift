/**
 * Writes public/data/rivers.json: the river points the "Rivers now" layer
 * watches, each snapped to the GloFAS cell carrying the river, with its usual
 * flow for every week of the year (10th, 50th, 90th percentile since 1997),
 * its typical yearly peak and its record. The live layer then needs only one
 * small forecast request. Re-run once a year; it resumes where it stopped,
 * since the free flood service allows only so many years of data an hour.
 *
 *   npx tsx scripts/make-rivers.ts
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";

import { parseHistory, peaks, pickCell, usualFor } from "../src/area/river";

// [river, place, country, lat, lon]: gauging sites and towns on large rivers, Pakistan first.
const SITES: [string, string, string, number, number][] = [
  ["Indus", "Tarbela", "Pakistan", 34.09, 72.70], ["Indus", "Kalabagh", "Pakistan", 32.96, 71.55], ["Indus", "Chashma", "Pakistan", 32.43, 71.38],
  ["Indus", "Taunsa", "Pakistan", 30.51, 70.85], ["Indus", "Guddu", "Pakistan", 28.42, 69.72], ["Indus", "Sukkur", "Pakistan", 27.68, 68.85],
  ["Indus", "Kotri", "Pakistan", 25.37, 68.33], ["Kabul", "Nowshera", "Pakistan", 34.01, 71.98], ["Swat", "Chakdara", "Pakistan", 34.65, 72.03],
  ["Jhelum", "Mangla", "Pakistan", 33.15, 73.64], ["Chenab", "Marala", "Pakistan", 32.67, 74.46], ["Chenab", "Trimmu", "Pakistan", 31.15, 72.15],
  ["Ravi", "Lahore", "Pakistan", 31.62, 74.30], ["Sutlej", "Sulemanki", "Pakistan", 30.38, 73.87],
  ["Ganges", "Patna", "India", 25.62, 85.15], ["Ganges", "Farakka", "India", 24.80, 87.92], ["Yamuna", "Delhi", "India", 28.63, 77.25],
  ["Kosi", "Chatara", "Nepal", 26.86, 87.16], ["Brahmaputra", "Guwahati", "India", 26.19, 91.74], ["Jamuna", "Bahadurabad", "Bangladesh", 25.09, 89.70],
  ["Padma", "Hardinge Bridge", "Bangladesh", 24.07, 89.03], ["Godavari", "Rajahmundry", "India", 17.00, 81.78], ["Krishna", "Vijayawada", "India", 16.51, 80.61],
  ["Narmada", "Bharuch", "India", 21.70, 73.00], ["Amu Darya", "Kerki", "Turkmenistan", 37.83, 65.21], ["Tigris", "Baghdad", "Iraq", 33.33, 44.39],
  ["Euphrates", "Hit", "Iraq", 33.64, 42.83], ["Yangtze", "Yichang", "China", 30.70, 111.28], ["Yangtze", "Wuhan", "China", 30.58, 114.30],
  ["Yangtze", "Datong", "China", 30.77, 117.62], ["Yellow River", "Lanzhou", "China", 36.06, 103.83], ["Mekong", "Vientiane", "Laos", 17.93, 102.60],
  ["Mekong", "Kratie", "Cambodia", 12.48, 106.02], ["Irrawaddy", "Mandalay", "Myanmar", 21.98, 96.07], ["Red River", "Hanoi", "Vietnam", 21.03, 105.86],
  ["Chao Phraya", "Nakhon Sawan", "Thailand", 15.70, 100.12], ["Nile", "Khartoum", "Sudan", 15.63, 32.52], ["Nile", "Aswan", "Egypt", 24.09, 32.89],
  ["Niger", "Niamey", "Niger", 13.51, 2.11], ["Niger", "Lokoja", "Nigeria", 7.80, 6.75], ["Congo", "Kinshasa", "DR Congo", -4.30, 15.30],
  ["Zambezi", "Victoria Falls", "Zimbabwe", -17.92, 25.85], ["Danube", "Vienna", "Austria", 48.23, 16.40], ["Danube", "Budapest", "Hungary", 47.50, 19.05],
  ["Rhine", "Cologne", "Germany", 50.94, 6.96], ["Elbe", "Dresden", "Germany", 51.05, 13.74], ["Po", "Pontelagoscuro", "Italy", 44.89, 11.61],
  ["Rhône", "Beaucaire", "France", 43.81, 4.64], ["Volga", "Volgograd", "Russia", 48.70, 44.52], ["Ob", "Salekhard", "Russia", 66.53, 66.60],
  ["Yenisei", "Igarka", "Russia", 67.47, 86.58], ["Lena", "Yakutsk", "Russia", 62.03, 129.73], ["Mississippi", "St. Louis", "United States", 38.63, -90.18],
  ["Mississippi", "Vicksburg", "United States", 32.32, -90.91], ["Missouri", "Hermann", "United States", 38.71, -91.44], ["Ohio", "Cincinnati", "United States", 39.09, -84.51],
  ["Columbia", "The Dalles", "United States", 45.61, -121.17], ["Amazon", "Óbidos", "Brazil", -1.92, -55.51], ["Paraná", "Rosario", "Argentina", -32.95, -60.63],
  ["Orinoco", "Ciudad Bolívar", "Venezuela", 8.14, -63.55], ["Magdalena", "Calamar", "Colombia", 10.25, -74.92],
];

const API = "https://flood-api.open-meteo.com/v1/flood";
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function get(url: string): Promise<unknown> {
  for (let attempt = 0; ; attempt++) {
    // A dropped connection is retried like a refusal: the run takes hours and should not die on one.
    const response = await fetch(url).catch(() => null);
    if (!response) { if (attempt === 1500) throw new Error(`no connection for ${url}`); await sleep(30000); continue; }
    if (response.ok) return response.json();
    if (response.status !== 429 || attempt === 1500) throw new Error(`${response.status} for ${url}`);
    await sleep(65000);
  }
}

const FILE = new URL("../public/data/rivers.json", import.meta.url);
const out: { river: string; place: string }[] = existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf8")) : [];
for (const [river, place, country, lat, lon] of SITES) {
  if (out.some((s) => s.river === river && s.place === place)) continue;
  const lats: string[] = [], lons: string[] = [];
  for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { lats.push((lat + i * 0.05).toFixed(3)); lons.push((lon + j * 0.05).toFixed(3)); }
  const cell = pickCell(await get(`${API}?latitude=${lats.join(",")}&longitude=${lons.join(",")}&daily=river_discharge&past_days=92&forecast_days=1`));
  if (!cell) { console.warn(`no river cell near ${place}`); continue; }
  const history = parseHistory(await get(`${API}?latitude=${cell.lat.toFixed(4)}&longitude=${cell.lon.toFixed(4)}&daily=river_discharge&start_date=1997-01-01&end_date=2026-11-30`));
  // Usual flow for each week of the year from every year on record (a date after the record includes them all).
  const weeks = Array.from({ length: 53 }, (_, w) => {
    const u = usualFor(history, new Date(Date.UTC(2027, 0, 1 + w * 7 + 3)).toISOString().slice(0, 10))!;
    return [u.p10, u.p50, u.p90].map((q) => Math.round(q * 10) / 10);
  });
  const { yearlyPeak, record } = peaks(history);
  out.push({ river, place, country, lat: cell.lat, lon: cell.lon, weeks, yearlyPeak: Math.round(yearlyPeak), record, from: history[0]!.date.slice(0, 4) });
  writeFileSync(FILE, JSON.stringify(out));
  console.log(`${river} at ${place}: ${Math.round(cell.q)} m3/s now, yearly peak ${Math.round(yearlyPeak)}`);
  await sleep(6000);
}
console.log(`${out.length} rivers written`);
