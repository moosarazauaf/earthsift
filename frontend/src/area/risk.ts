/**
 * Is this place safe? A plain verdict on three questions people ask before
 * they build, buy, plant or travel: has the ground flooded before, is it
 * steep enough for landslides, and what does the coming week bring. For
 * flood-prone ground it also finds the nearest higher ground to head for.
 * Every rating comes from measured data, with fixed thresholds stated here.
 */
import type { AoiGeometry } from "../app/types";
import { squareAround } from "../app/logic";
import { pointFacts } from "./identify";
import { type HeightGrid, fetchHeights, insideRings, latToTileY, lonToTileX, terrainStats, tileYToLat } from "./elevation";
import { type Warning, fetchOutlook, warnings } from "./outlook";
import { type WaterHistory, fetchWaterHistory } from "./waterHistory";

const TILE = 256;
/** Higher ground means at least this much above the centre: more than the few metres of error in the height data. */
export const RISE_M = 10;

export type Level = "high" | "medium" | "low";
export interface RiskItem { hazard: "flood" | "torrent" | "landslide" | "week"; level: Level; title: string; text: string }

/**
 * How the two flood ratings did on 94 random 10 km squares in Pakistan, against the 2022 floods: areas that
 * flooded (at least 5% newly under water) out of areas given each rating. Kept in step with docs/validation by a test.
 */
export const TRACK_RECORD: Record<"flood" | "torrent", Partial<Record<Level, [flooded: number, rated: number]>>> = {
  flood: { high: [18, 18], medium: [3, 8], low: [3, 68] },
  torrent: { medium: [4, 11], low: [20, 83] },
};
export const VALIDATION_URL = "https://github.com/moosarazauaf/earthsift/blob/main/docs/VALIDATION.md";

/** A middle flood rating was right less than half the time, so it asks for a check instead of claiming some risk. */
export function levelWord(r: Pick<RiskItem, "hazard" | "level">, long = false): string {
  if (r.level !== "medium") return r.level === "high" ? "High" : "Low";
  return r.hazard === "flood" || r.hazard === "torrent" ? (long ? "Worth checking" : "Check") : "Some";
}

/** The tested record of a rating in one sentence; null where there is nothing to test (the forecast). */
export function trackRecord(r: Pick<RiskItem, "hazard" | "level">): string | null {
  if (r.hazard === "landslide") return "Not yet tested against past landslides.";
  if (r.hazard === "week") return null;
  const n = TRACK_RECORD[r.hazard][r.level];
  if (!n) return null;
  const rated = `${n[0]} of ${n[1]} areas rated "${levelWord(r, true)}"`;
  return r.hazard === "torrent" && r.level === "low"
    ? `Not a sign of safety: in Pakistan's 2022 floods, ${rated} here flooded anyway, from any cause.`
    : `Tested on Pakistan's 2022 floods: ${rated} flooded.`;
}
export interface HighGround { lon: number; lat: number; km: number; direction: string; aboveM: number }

const DIRECTIONS = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"];

/**
 * The nearest spot at least `rise` metres above the ground at (lon, lat).
 * A spot counts only when its whole 3 × 3 neighbourhood is that high, so a
 * single building or tree in the height data is not taken for a hill.
 */
export function highGround(g: Pick<HeightGrid, "heights" | "width" | "height" | "x0" | "y0" | "z">, lon: number, lat: number, rise = RISE_M): HighGround | null {
  const col0 = Math.floor((lonToTileX(lon, g.z) - g.x0) * TILE), row0 = Math.floor((latToTileY(lat, g.z) - g.y0) * TILE);
  if (col0 < 1 || row0 < 1 || col0 >= g.width - 1 || row0 >= g.height - 1) return null;
  const at = (r: number, c: number) => g.heights[r * g.width + c]!;
  let base = 0;
  for (let dr = -1; dr <= 1; dr += 1) for (let dc = -1; dc <= 1; dc += 1) base += at(row0 + dr, col0 + dc) / 9;
  const toLon = (c: number) => ((g.x0 + (c + 0.5) / TILE) / 2 ** g.z) * 360 - 180;
  const toLat = (r: number) => tileYToLat(g.y0 + (r + 0.5) / TILE, g.z);
  const kx = 111.32 * Math.cos((lat * Math.PI) / 180);
  let best: HighGround | null = null;
  for (let r = 1; r < g.height - 1; r += 1) {
    const dy = (toLat(r) - lat) * 110.57;
    if (best && Math.abs(dy) >= best.km) continue;
    for (let c = 1; c < g.width - 1; c += 1) {
      const dx = (toLon(c) - lon) * kx;
      const km = Math.hypot(dx, dy);
      if (best && km >= best.km) continue;
      let low = Infinity;
      for (let dr = -1; dr <= 1 && low >= base + rise; dr += 1) for (let dc = -1; dc <= 1; dc += 1) low = Math.min(low, at(r + dr, c + dc));
      if (low < base + rise) continue;
      const bearing = (Math.atan2(dx, dy) * 180) / Math.PI;
      best = { lon: toLon(c), lat: toLat(r), km, direction: DIRECTIONS[Math.round(((bearing + 360) % 360) / 45) % 8]!, aboveM: at(r, c) - base };
    }
  }
  return best;
}

const pct = (v: number) => (v > 0 && v < 0.005 ? "under 1%" : `${Math.round(v * 100)}%`);
const distance = (km: number) => (km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`);

/** The verdicts, from whatever could be read; a missing input leaves its item out. */
/**
 * Hill torrents: flat ground with mountains close by, which send flash floods onto the plain in heavy rain
 * (Rajanpur below the Sulaiman range in 2022). Thresholds chosen on 14 towns (docs/VALIDATION.md), so the
 * rating stops at "Worth checking": it is a prompt to look, not a finding.
 */
export const TORRENT = { flat: 0.3, rise: 800 };

export function rateRisks(input: { water?: WaterHistory | null; steep?: number | null; week?: Warning[]; ground?: HighGround | null; groundSearched?: boolean; flat?: number | null; nearbyRise?: number | null }): RiskItem[] {
  const out: RiskItem[] = [];
  const w = input.water;
  if (w !== undefined) {
    const level: Level = !w ? "low" : w.sometimes >= 0.05 ? "high" : w.sometimes >= 0.01 ? "medium" : "low";
    let text = !w || w.ever === 0 ? "No surface water was seen here in any Landsat image from 1984 to 2021."
      : level === "low" ? (w.often >= 0.005 ? `Water covers ${pct(w.often)} of the area most of the time (rivers, lakes), but almost no other ground here floods now and then.` : `Water was seen on only ${pct(w.ever)} of the area since 1984; almost no ground here floods.`)
      : `${pct(w.sometimes)} of the area has been under water some of the time since 1984: floodplain, seasonal wetland or a moving river. It has flooded before and can again.`;
    if (level !== "low" && input.groundSearched) {
      text += input.ground
        ? ` Nearest ground ${RISE_M} m or more above the centre: ${distance(input.ground.km)} ${input.ground.direction}.`
        : ` There is no ground ${RISE_M} m above the centre anywhere in this area.`;
    }
    out.push({ hazard: "flood", level, title: "Flooding", text });
  }
  if (typeof input.flat === "number" && typeof input.nearbyRise === "number") {
    const exposed = input.flat >= TORRENT.flat && input.nearbyRise >= TORRENT.rise;
    out.push({
      hazard: "torrent", level: exposed ? "medium" : "low", title: "Hill torrents",
      text: exposed
        ? `${pct(input.flat)} of the area is flat, and the land rises ${Math.round(input.nearbyRise).toLocaleString("en")} m within 50 km: heavy rain in those hills can send flash floods onto this plain, even where rivers never reached.`
        : input.nearbyRise >= TORRENT.rise ? "Mountains are close, but little of this ground is flat enough for torrent water to spread and stand." : "No high ground close enough to send hill torrents here.",
    });
  }
  if (typeof input.steep === "number") {
    const s = input.steep;
    const level: Level = s > 0.25 ? "high" : s > 0.1 ? "medium" : "low";
    out.push({ hazard: "landslide", level, title: "Landslides", text: level === "low" ? `Mostly gentle ground: ${pct(s)} is steeper than 15°.` : `${pct(s)} of the area is steeper than 15°, where heavy rain can set off landslides and rockfall.` });
  }
  if (input.week) {
    const level: Level = input.week.some((x) => x.kind === "rain" || x.kind === "heat") ? "high" : input.week.length ? "medium" : "low";
    out.push({ hazard: "week", level, title: "Next 7 days", text: input.week.length ? input.week.map((x) => x.text).join(" ") : "No heavy rain, dangerous heat, frost, gales or unhealthy air in the forecast." });
  }
  return out;
}

/** The raw measurements behind the ratings, shown so a reader can check them. */
export interface RiskSignals {
  /** Share of the area flatter than 2 degrees. */
  flat: number | null;
  /** How far the land rises above the area's mean height within 50 km of its centre (m). */
  nearbyRise: number | null;
  /** Water occurrence (% of views since 1984) at the centre point itself. */
  centreWater: number | null;
}

export interface RiskCheck { items: RiskItem[]; ground: HighGround | null; failed: string[]; signals: RiskSignals }

/** The heights of the cells whose centres fall inside the grid's area. */
export function heightsInside(g: Pick<HeightGrid, "heights" | "width" | "height" | "x0" | "y0" | "z" | "rings">): number[] {
  const out: number[] = [];
  for (let r = 0; r < g.height; r += 1) {
    const lat = tileYToLat(g.y0 + (r + 0.5) / TILE, g.z);
    for (let c = 0; c < g.width; c += 1) {
      if (insideRings(((g.x0 + (c + 0.5) / TILE) / 2 ** g.z) * 360 - 180, lat, g.rings)) out.push(g.heights[r * g.width + c]!);
    }
  }
  return out;
}

/** How far the land rises within `km` of a point above a given height: mountains that can send torrents down. */
export async function nearbyRise(lon: number, lat: number, above: number, km = 50, signal?: AbortSignal): Promise<number> {
  const g = await fetchHeights(squareAround(lon, lat, km * 2), signal);
  // The tiles reach well beyond the square at low zoom; only cells inside it count.
  return Math.max(0, heightsInside(g).reduce((m, h) => (h > m ? h : m), -Infinity) - above);
}

/** Reads water history, terrain and the forecast at once; each can fail alone. */
export async function riskCheck(aoi: AoiGeometry, lat: number, lon: number, signal?: AbortSignal): Promise<RiskCheck> {
  const [water, grid, outlook, centre] = await Promise.allSettled([fetchWaterHistory(aoi, signal), fetchHeights(aoi, signal), fetchOutlook(lat, lon, signal), pointFacts(lon, lat, signal)]);
  const g = grid.status === "fulfilled" ? grid.value : null;
  const stats = g ? terrainStats(g.heights, g.width, g.height, g.x0, g.y0, g.z, g.rings) : null;
  const rise = stats ? await nearbyRise(lon, lat, stats.mean, 50, signal).catch(() => null) : null;
  const signals: RiskSignals = { flat: stats ? stats.slopeShares[0]! : null, nearbyRise: rise, centreWater: centre.status === "fulfilled" ? centre.value.water : null };
  const ground = g ? highGround(g, lon, lat) : null;
  const items = rateRisks({
    water: water.status === "fulfilled" ? water.value : undefined,
    steep: stats ? stats.slopeShares[3]! + stats.slopeShares[4]! : null,
    week: outlook.status === "fulfilled" ? warnings(outlook.value.days) : undefined,
    ground, groundSearched: !!g,
    flat: signals.flat, nearbyRise: signals.nearbyRise,
  });
  const failed = [water.status === "rejected" && "water history", !stats && "elevation", outlook.status === "rejected" && "forecast"].filter((x): x is string => !!x);
  return { items, ground, failed, signals };
}

export const RISK_SOURCES = "Hill torrents from the share of flat ground and how far the land rises within 50 km (AWS Terrain Tiles); a weak screening rule: in 2022 tests on 94 random squares, 4 of the 11 it flagged flooded. Flooding from JRC Global Surface Water (every Landsat image 1984 to 2021, 30 m), which misses floods that came and went between images or under cloud, and street flooding in towns. Slope and higher ground from AWS Terrain Tiles (about 30 m; heights include buildings and trees). Forecast from Open-Meteo. A first look, not a survey: check with local authorities before you build or buy.";
