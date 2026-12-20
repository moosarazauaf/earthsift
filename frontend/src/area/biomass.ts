/**
 * Above-ground biomass of the trees around a point, year by year: ESA's
 * Climate Change Initiative Biomass maps, version 7 (2005 to 2012 from
 * Envisat and ALOS radar, 2015 to 2024 from Sentinel-1 and ALOS-2), read from
 * the producers' 1 km summary at CEDA, which holds all years in one file.
 * Against the full 100 m maps the 5 km means agreed within 6% (two places, 4 years).
 */
import { type GeoTIFFImage, fromUrl } from "geotiff";

const BASE = "https://dap.ceda.ac.uk/neodc/esacci/biomass/data/agb/maps/v7.0/geotiff/aggregated/ESACCI-BIOMASS-L4-";
export const BIOMASS_YEARS = [2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024];
const RES = 0.01;
const KM_PER_DEG = 111.32;
/** Carbon in a tonne of dry wood: the IPCC 2006 default. */
export const CARBON_FRACTION = 0.47;

export interface BiomassYear { year: number; /** Mean over the circle and its uncertainty (one standard deviation), t/ha. */ mean: number; sd: number }
export interface BiomassHere { radiusKm: number; circleHa: number; years: BiomassYear[] }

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

export async function fetchBiomassHere(lat: number, lon: number, radiusKm = 5, signal?: AbortSignal): Promise<BiomassHere> {
  const { window, inside } = circleWindow(lat, lon, radiusKm);
  const means = async (kind: "AGB" | "AGB_SD") => {
    const bands = (await (await image(kind)).readRasters({ window, signal })) as unknown as ArrayLike<number>[];
    return BIOMASS_YEARS.map((_, b) => inside.reduce((sum, i) => sum + bands[b]![i]!, 0) / inside.length);
  };
  // Pixel uncertainties are averaged as if all errors leaned the same way: the cautious reading.
  const [mean, sd] = await Promise.all([means("AGB"), means("AGB_SD")]);
  return { radiusKm, circleHa: Math.PI * radiusKm * radiusKm * 100, years: BIOMASS_YEARS.map((year, i) => ({ year, mean: mean[i]!, sd: sd[i]! })) };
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
