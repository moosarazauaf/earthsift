/**
 * Land cover of an area from ESA WorldCover 2021 (10 m): the share of each
 * class and a map. A quick read used by the area overview; WorldCover is a
 * classification with a reported overall accuracy of about 77%.
 */
import type { AoiGeometry } from "../app/types";
import { type EngineHooks, type EngineOverlay, M2_PER_HA, type Rgb, classImage, hex, makeOverlay } from "./common";
import { type Grid, buildGrid, projectAoi, rasterMask } from "./geo";
import { readOntoGrid } from "./raster";

const STAC_SEARCH = "https://planetarycomputer.microsoft.com/api/stac/v1/search";
const COLLECTION = "esa-worldcover";
const VERSION = "2021_v200";

/** Class codes and colours from the WorldCover 2021 product user manual. */
export const WORLDCOVER: Record<number, { name: string; colour: Rgb }> = {
  10: { name: "Tree cover", colour: [0, 100, 0] },
  20: { name: "Shrubland", colour: [255, 187, 34] },
  30: { name: "Grassland", colour: [255, 255, 76] },
  40: { name: "Cropland", colour: [240, 150, 255] },
  50: { name: "Built-up", colour: [250, 0, 0] },
  60: { name: "Bare or sparse vegetation", colour: [180, 180, 180] },
  70: { name: "Snow and ice", colour: [240, 240, 240] },
  80: { name: "Permanent water", colour: [0, 100, 200] },
  90: { name: "Herbaceous wetland", colour: [0, 150, 160] },
  95: { name: "Mangroves", colour: [0, 207, 117] },
  100: { name: "Moss and lichen", colour: [250, 230, 160] },
};

export interface CoverRequest {
  aoi: AoiGeometry;
  /** Size of the map drawn on the globe; the shares are counted on a finer grid. */
  maxPixels: number;
}

/**
 * Pixels for counting. WorldCover's coarse versions keep the commonest class of each block, so small
 * classes shrink: in Swat (5,300 km2) water was 24% too low at 320 m, 11% at 160 m and 2% at 40 m.
 * This many pixels reads such a district at 40 m, about 2.5 MB.
 */
const COUNT_PIXELS = 10_000_000;
/** From this resolution on, the undercount of small classes is worth a warning. */
const COARSE_M = 80;
export const coarseNote = (resolution: number) => (resolution >= COARSE_M ? ` At ${resolution} m, small scattered classes such as water and built-up come out too low; choose a smaller area for a closer count.` : "");

/** The map on a coarser grid: the class under each pixel's centre. */
export function thinMap(map: Uint8Array, from: Grid, to: Grid): Uint8Array {
  const out = new Uint8Array(to.width * to.height);
  for (let r = 0; r < to.height; r += 1) {
    const row = Math.floor((from.north - (to.north - (r + 0.5) * to.res)) / from.res);
    if (row < 0 || row >= from.height) continue;
    for (let c = 0; c < to.width; c += 1) {
      const col = Math.floor((to.west + (c + 0.5) * to.res - from.west) / from.res);
      if (col >= 0 && col < from.width) out[r * to.width + c] = map[row * from.width + col]!;
    }
  }
  return out;
}

/** Hectares and share of each class among the mapped pixels inside the mask, largest first. */
export function coverShares(map: Uint8Array, mask: Uint8Array, pixelHa: number): { code: number; name: string; ha: number; share: number }[] {
  const counts = new Map<number, number>();
  let total = 0;
  for (let i = 0; i < map.length; i += 1) {
    const c = map[i] as number;
    if (!mask[i] || !c) continue;
    counts.set(c, (counts.get(c) ?? 0) + 1);
    total += 1;
  }
  return [...counts.entries()]
    .map(([code, n]) => ({ code, name: WORLDCOVER[code]?.name ?? `Class ${code}`, ha: n * pixelHa, share: total ? n / total : 0 }))
    .sort((a, b) => b.ha - a.ha);
}

/** The shares as a CSV, with the place, the source and the limits of the figures on top. */
export function coverCsv(label: string, shares: ReturnType<typeof coverShares>, resolution: number): string {
  return [
    `# Land cover of ${label.replace(/\s+/g, " ")}, 2021`,
    `# Source: ESA WorldCover 2021 v200 (10 m, CC BY 4.0), read at ${resolution} m by Earthsift`,
    "# A classification with a reported overall accuracy of about 77%; hectares are counted pixels, not corrected for its errors",
    ...(coarseNote(resolution) ? [`#${coarseNote(resolution)}`] : []),
    "class_code,class,hectares,percent",
    ...shares.map((s) => `${s.code},${s.name},${s.ha.toFixed(2)},${(s.share * 100).toFixed(2)}`),
  ].join("\n") + "\n";
}

export async function runCover(request: CoverRequest, hooks: EngineHooks) {
  const aoi = projectAoi(request.aoi);
  const grid = buildGrid(aoi, 10, COUNT_PIXELS);
  hooks.progress({ stage: "ACQUIRING_DATA", done: 0, total: 1, detail: "Finding the land-cover map" });
  const response = await fetch(STAC_SEARCH, {
    method: "POST", signal: hooks.signal, headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ collections: [COLLECTION], bbox: aoi.lonLatBounds, limit: 20 }),
  });
  if (!response.ok) throw new Error("The land-cover catalogue is temporarily unavailable.");
  const tiles = ((await response.json()) as { features: { id: string; assets: Record<string, { href: string }> }[] }).features
    .filter((f) => f.id.includes(VERSION) && f.assets.map);
  if (!tiles.length) throw new Error("No WorldCover map covers this area.");
  const map = new Uint8Array(grid.width * grid.height);
  let done = 0;
  for (const tile of tiles) {
    const part = await readOntoGrid(tile.assets.map!.href, COLLECTION, 4326, grid, true, hooks.signal);
    for (let i = 0; i < map.length; i += 1) if (!map[i]) map[i] = part[i] as number;
    done += 1;
    hooks.progress({ stage: "PROCESSING_IMAGERY", done, total: tiles.length, detail: "Reading the land-cover map" });
  }
  const pixelHa = grid.res ** 2 / M2_PER_HA;
  const shares = coverShares(map, rasterMask(aoi.rings, grid), pixelHa);
  const drawn = buildGrid(aoi, 10, request.maxPixels);
  const mask = rasterMask(aoi.rings, drawn);
  const masked = thinMap(map, grid, drawn).map((v, i) => (mask[i] ? v : 0));
  const colours = Object.fromEntries(Object.entries(WORLDCOVER).map(([c, v]) => [Number(c), v.colour])) as Record<number, Rgb>;
  const overlay: EngineOverlay = await makeOverlay("Land cover 2021 (ESA WorldCover)", classImage(masked, colours), drawn, {
    classes: shares.map((s) => ({ label: s.name, color: hex(WORLDCOVER[s.code]?.colour ?? [128, 128, 128]) })),
  }, hooks);
  return { type: "cover" as const, shares, resolution: grid.res, overlays: { cover: overlay }, grid: { epsg: drawn.epsg, res: drawn.res, width: drawn.width, height: drawn.height } };
}

export type CoverResult = Awaited<ReturnType<typeof runCover>>;
