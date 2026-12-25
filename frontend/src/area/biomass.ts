/**
 * Above-ground biomass of the trees around a point, year by year: ESA's
 * Climate Change Initiative Biomass maps, version 7 (2005 to 2012 from
 * Envisat and ALOS radar, 2015 to 2024 from Sentinel-1 and ALOS-2), read from
 * the producers' 1 km summary at CEDA, which holds all years in one file.
 * Against the full 100 m maps the 5 km means agreed within 6% (two places, 4 years).
 */
import { type GeoTIFFImage, fromUrl } from "geotiff";

import type { AoiGeometry } from "../app/types";
import { contains } from "./districts";

const BASE = "https://dap.ceda.ac.uk/neodc/esacci/biomass/data/agb/maps/v7.0/geotiff/aggregated/ESACCI-BIOMASS-L4-";
export const BIOMASS_YEARS = [2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024];
const RES = 0.01;
const KM_PER_DEG = 111.32;
/** Carbon in a tonne of dry wood: the IPCC 2006 default. */
export const CARBON_FRACTION = 0.47;

export interface BiomassYear { year: number; /** Mean over the circle and its uncertainty (one standard deviation), t/ha. */ mean: number; sd: number }
export interface BiomassHere { radiusKm: number; circleHa: number; years: BiomassYear[] }
export interface BiomassIn { ha: number; years: BiomassYear[] }

export interface CircleWindow { window: [number, number, number, number]; /** Positions in the window whose centre is inside the circle. */ inside: number[] }

/** The 1 km pixels of the world map whose centres lie within the circle. */
export function circleWindow(lat: number, lon: number, radiusKm: number): CircleWindow {
  const dy = radiusKm / KM_PER_DEG, kmX = KM_PER_DEG * Math.cos((lat * Math.PI) / 180), dx = radiusKm / kmX;
  // shortcut: a circle across 180° is cut at the edge of the map; read both sides if anyone asks about Fiji.
  const c0 = Math.max(0, Math.floor((lon - dx + 180) / RES)), c1 = Math.min(36_000, Math.ceil((lon + dx + 180) / RES));
  const r0 = Math.max(0, Math.floor((90 - lat - dy) / RES)), r1 = Math.min(18_000, Math.ceil((90 - lat + dy) / RES));
  const inside: number[] = [];
  for (let r = r0; r < r1; r++) for (let c = c0; c < c1; c++) {
    const north = (90 - (r + 0.5) * RES - lat) * KM_PER_DEG, east = (-180 + (c + 0.5) * RES - lon) * kmX;
    if (Math.hypot(north, east) <= radiusKm) inside.push((r - r0) * (c1 - c0) + (c - c0));
  }
  return { window: [c0, r0, c1, r1], inside };
}

const files = new Map<string, Promise<GeoTIFFImage>>();
function image(kind: "AGB" | "AGB_SD"): Promise<GeoTIFFImage> {
  let hit = files.get(kind);
  if (!hit) {
    hit = fromUrl(`${BASE}${kind}-MERGED-1000m-fv7.0.tif`, { blockSize: 65_536 } as unknown as Parameters<typeof fromUrl>[1]).then((t) => t.getImage());
    hit.catch(() => files.delete(kind));
    files.set(kind, hit);
  }
  return hit;
}

/**
 * Whether the 2005 map has no data here. It has a hole over southern Pakistan
 * filled with zeros: there every pixel wooded in 2006 and 2007 is 0 in 2005,
 * against 5% or less in the districts outside it.
 */
export function firstYearMissing(first: ArrayLike<number>, second: ArrayLike<number>, third: ArrayLike<number>, inside: number[]): boolean {
  const wooded = inside.filter((i) => second[i]! > 0 && third[i]! > 0);
  return wooded.filter((i) => first[i] === 0).length > wooded.length / 2;
}

/**
 * The largest rise from one year to the next, if over 30%: faster than trees
 * grow over an area this size. Of Pakistan's wooded districts the hill forests
 * stay under 30%, while irrigated and desert ones jump by 40% to tenfold.
 */
export function biomassJump(years: BiomassYear[]): { year: number; pct: number } | null {
  let top: { year: number; pct: number } | null = null;
  years.forEach((b, i) => {
    const a = years[i - 1];
    if (!a || b.year - a.year !== 1 || b.mean - a.mean <= 1 || b.mean <= a.mean * 1.3) return;
    const pct = a.mean > 0 ? Math.round((b.mean / a.mean - 1) * 100) : Infinity;
    if (!top || pct > top.pct) top = { year: b.year, pct };
  });
  return top;
}

async function readYears(window: CircleWindow["window"], inside: number[], signal?: AbortSignal): Promise<BiomassYear[]> {
  const means = async (kind: "AGB" | "AGB_SD") => {
    const bands = (await (await image(kind)).readRasters({ window, signal })) as unknown as ArrayLike<number>[];
    return { mean: BIOMASS_YEARS.map((_, b) => inside.reduce((sum, i) => sum + bands[b]![i]!, 0) / inside.length), hole: firstYearMissing(bands[0]!, bands[1]!, bands[2]!, inside) };
  };
  // Pixel uncertainties are averaged as if all errors leaned the same way: the cautious reading.
  const [agb, sd] = await Promise.all([means("AGB"), means("AGB_SD")]);
  return BIOMASS_YEARS.map((year, i) => ({ year, mean: agb.mean[i]!, sd: sd.mean[i]! })).slice(agb.hole ? 1 : 0);
}

export async function fetchBiomassHere(lat: number, lon: number, radiusKm = 5, signal?: AbortSignal): Promise<BiomassHere> {
  const { window, inside } = circleWindow(lat, lon, radiusKm);
  return { radiusKm, circleHa: Math.PI * radiusKm * radiusKm * 100, years: await readYears(window, inside, signal) };
}

/** Largest area read whole: about 400 by 400 km, 10 to 20 MB in a dense forest. */
export const MAX_AREA_PIXELS = 160_000;

/** The 1 km pixels whose centres lie inside a polygon, and the area they cover; null when the box is too large to read. */
export function areaWindow(geometry: AoiGeometry): (CircleWindow & { ha: number }) | null {
  const points = (geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates).flat(2);
  const lons = points.map((p) => p[0]!), lats = points.map((p) => p[1]!);
  const c0 = Math.max(0, Math.floor((Math.min(...lons) + 180) / RES)), c1 = Math.min(36_000, Math.ceil((Math.max(...lons) + 180) / RES));
  const r0 = Math.max(0, Math.floor((90 - Math.max(...lats)) / RES)), r1 = Math.min(18_000, Math.ceil((90 - Math.min(...lats)) / RES));
  if ((c1 - c0) * (r1 - r0) > MAX_AREA_PIXELS) return null;
  const inside: number[] = [];
  let ha = 0;
  for (let r = r0; r < r1; r++) {
    const lat = 90 - (r + 0.5) * RES, pixelHa = (RES * KM_PER_DEG) ** 2 * Math.cos((lat * Math.PI) / 180) * 100;
    for (let c = c0; c < c1; c++) if (contains(geometry, -180 + (c + 0.5) * RES, lat)) { inside.push((r - r0) * (c1 - c0) + (c - c0)); ha += pixelHa; }
  }
  return { window: [c0, r0, c1, r1], inside, ha };
}

/** Mean biomass inside a polygon each year, such as a district; null when it is too large. */
export async function fetchBiomassIn(geometry: AoiGeometry, signal?: AbortSignal): Promise<BiomassIn | null> {
  const area = areaWindow(geometry);
  if (!area) return null;
  if (!area.inside.length) throw new Error("No 1 km pixel lies inside this area.");
  return { ha: area.ha, years: await readYears(area.window, area.inside, signal) };
}

export type BiomassVerdict = "loss" | "likely loss" | "unclear" | "likely gain" | "gain";

/**
 * Whether the biomass changed from one map to another, by the rule in the
 * producers' own change tool (create_change_maps.py, v7): clear when the two
 * ranges of one standard deviation do not overlap, likely when the later value
 * leaves the earlier range, and otherwise not significant.
 */
export function biomassChange(a: BiomassYear, b: BiomassYear): BiomassVerdict {
  if (b.mean < a.mean - a.sd) return b.mean + b.sd < a.mean - a.sd ? "loss" : "likely loss";
  if (b.mean > a.mean + a.sd) return b.mean - b.sd > a.mean + a.sd ? "gain" : "likely gain";
  return "unclear";
}
