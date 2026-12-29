/**
 * Tree cover loss 2001 to 2025 (Hansen et al. 2013, Science, updated yearly by
 * the University of Maryland; served by Global Forest Watch). Each 30 m pixel
 * that was tree cover in 2000 (at least 30% canopy) and later lost it, by year.
 *
 * The tiles are data, not pictures: blue holds the year of loss (1 = 2001) and
 * red the share of lost pixels (255 when every pixel under it was lost, lower
 * when zoomed out). Earthsift colours them itself: older loss pale yellow,
 * recent loss deep red.
 */
import type { AoiGeometry } from "../app/types";

export const LOSS_TILES = "https://tiles.globalforestwatch.org/umd_tree_cover_loss/v1.13/dynamic";
/**
 * The part of that loss caused by fire (Tyukavina et al. 2022, Frontiers in Remote Sensing, updated with
 * the loss data), served the same way: every fire pixel is also a loss pixel, with the same year.
 */
export const FIRE_TILES = "https://tiles.globalforestwatch.org/umd_tree_cover_loss_from_fires/v1.13/dynamic";
/** Colours when the map shows the cause: fire orange, all other loss (clearing, logging, storms) violet. */
export const FIRE_RGB: [number, number, number] = [255, 120, 0];
export const OTHER_RGB: [number, number, number] = [170, 70, 230];
export const LOSS_FIRST = 2001;
export const LOSS_LAST = 2025;

export const LOSS_PERIODS = [
  { id: "all", label: "2001 to 2025", from: 2001 },
  { id: "10", label: "Last 10 years (2016 to 2025)", from: 2016 },
  { id: "5", label: "Last 5 years (2021 to 2025)", from: 2021 },
  { id: "1", label: "2025 only", from: 2025 },
] as const;
export type LossPeriod = (typeof LOSS_PERIODS)[number]["id"];

/** Pale yellow (2001) through orange to deep red (2025). */
const STOPS: [number, [number, number, number]][] = [[0, [255, 230, 140]], [0.45, [255, 150, 40]], [0.75, [235, 60, 40]], [1, [170, 0, 60]]];
export function lossColour(year: number): [number, number, number] {
  const t = Math.min(1, Math.max(0, (year - LOSS_FIRST) / (LOSS_LAST - LOSS_FIRST)));
  const i = STOPS.findIndex(([s]) => s >= t);
  if (i <= 0) return STOPS[0]![1];
  const [s0, c0] = STOPS[i - 1]!, [s1, c1] = STOPS[i]!;
  const f = (t - s0) / (s1 - s0);
  return c0.map((v, k) => Math.round(v + (c1[k]! - v) * f)) as [number, number, number];
}
export const LOSS_GRADIENT = `linear-gradient(90deg, ${STOPS.map(([s, c]) => `rgb(${c.join(",")}) ${s * 100}%`).join(", ")})`;

/** Recolour one tile's pixels in place: the year (or a fixed colour, by cause) sets the colour, the share of loss the opacity. */
export function recolourLoss(px: Uint8ClampedArray, from: number = LOSS_FIRST, fixed?: [number, number, number]): void {
  for (let i = 0; i < px.length; i += 4) {
    const year = LOSS_FIRST - 1 + px[i + 2]!;
    // Year 0 means the year was lost to averaging when zoomed out: show it in the middle of the period.
    const shown = px[i + 2] === 0 ? Math.round((from + LOSS_LAST) / 2) : year;
    if (px[i + 3] === 0 || shown < from) { px[i + 3] = 0; continue; }
    const [r, g, b] = fixed ?? lossColour(shown);
    // Square root, so thinly scattered loss stays visible from far out.
    px[i + 3] = Math.round(70 + 185 * Math.sqrt(px[i]! / 255));
    px[i] = r; px[i + 1] = g; px[i + 2] = b;
  }
}

export const lossTileUrl = (from: number, tiles = LOSS_TILES) => `${tiles}/{z}/{x}/{y}.png?start_year=${from}&end_year=${LOSS_LAST}&tree_cover_density_threshold=30`;

/** Zoom 12 tiles: 512 px across about 10 km at the equator, so each pixel (~19 m) is finer than the 30 m data. */
const COUNT_ZOOM = 12, TILE = 512;
const EARTH_M = 40075016.686;

/** Loss in a circle (`radiusKm` set) or in a whole district (`radiusKm` null). */
export interface LossHere { radiusKm: number | null; areaHa: number; byYear: { year: number; ha: number; fire: number }[]; totalHa: number; fireHa: number }

/**
 * Add one tile's lost area to `ha` (indexed by year - 2001), counting pixels within `rPix` of the centre.
 * Positions are in whole-world pixels at the counting zoom; red is the share of the pixel that was lost.
 */
export function countLoss(px: Uint8ClampedArray, tileX: number, tileY: number, cx: number, cy: number, rPix: number, pixelHa: number, ha: number[]): void {
  for (let j = 0; j < TILE; j++) {
    const dy = tileY * TILE + j + 0.5 - cy;
    if (Math.abs(dy) > rPix) continue;
    for (let i = 0; i < TILE; i++) {
      const k = (j * TILE + i) * 4;
      if (px[k + 3] === 0 || px[k + 2] === 0) continue; // no loss, or a year lost to averaging
      const dx = tileX * TILE + i + 0.5 - cx;
      if (dx * dx + dy * dy > rPix * rPix) continue;
      const y = px[k + 2]! - 1;
      if (y < ha.length) ha[y]! += pixelHa * px[k]! / 255;
    }
  }
}

/** One tile's pixels, or null where the server has no loss data (sea, desert). */
async function tilePixels(source: string, zoom: number, tx: number, ty: number, signal?: AbortSignal): Promise<Uint8ClampedArray | null> {
  const n = 2 ** zoom;
  const url = lossTileUrl(LOSS_FIRST, source).replace("{z}", String(zoom)).replace("{x}", String(((tx % n) + n) % n)).replace("{y}", String(ty));
  const res = await fetch(url, { signal });
  if (res.status === 404 || res.status === 204) return null;
  if (!res.ok) throw new Error(`Tree cover loss tile: HTTP ${res.status}`);
  const ctx = new OffscreenCanvas(TILE, TILE).getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(await createImageBitmap(await res.blob()), 0, 0);
  return ctx.getImageData(0, 0, TILE, TILE).data;
}

function summary(radiusKm: number | null, areaHa: number, ha: number[], fire: number[]): LossHere {
  // Fire is part of the loss; never let rounding at tile edges show more fire than loss.
  const byYear = ha.map((v, i) => ({ year: LOSS_FIRST + i, ha: v, fire: Math.min(v, fire[i]!) }));
  const sum = (k: "ha" | "fire") => byYear.reduce((a, y) => a + y[k], 0);
  return { radiusKm, areaHa, byYear, totalHa: sum("ha"), fireHa: sum("fire") };
}
const noYears = () => new Array<number>(LOSS_LAST - LOSS_FIRST + 1).fill(0);

/** Tree cover lost each year 2001 to 2025 within `radiusKm` of a point, read from the same tiles as the layer. */
export async function fetchLossHere(lat: number, lon: number, radiusKm = 5, signal?: AbortSignal): Promise<LossHere> {
  const n = 2 ** COUNT_ZOOM, world = n * TILE;
  const cx = ((lon + 180) / 360) * world;
  const s = Math.sin((lat * Math.PI) / 180);
  const cy = (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * world;
  const pixelM = (EARTH_M * Math.cos((lat * Math.PI) / 180)) / world;
  const rPix = (radiusKm * 1000) / pixelM;
  const ha = noYears(), fire = noYears();
  const tiles: [number, number][] = [];
  for (let ty = Math.floor((cy - rPix) / TILE); ty <= Math.floor((cy + rPix) / TILE); ty++)
    for (let tx = Math.floor((cx - rPix) / TILE); tx <= Math.floor((cx + rPix) / TILE); tx++) tiles.push([tx, ty]);
  const read = async (source: string, tx: number, ty: number, into: number[]) => {
    const px = await tilePixels(source, COUNT_ZOOM, tx, ty, signal);
    // tx stays unwrapped here, so a circle across the antimeridian still lines up; only the request wraps.
    if (px) countLoss(px, tx, ty, cx, cy, rPix, (pixelM * pixelM) / 10_000, into);
  };
  await Promise.all(tiles.flatMap(([tx, ty]) => [read(LOSS_TILES, tx, ty, ha), read(FIRE_TILES, tx, ty, fire)]));
  return summary(radiusKm, Math.PI * radiusKm * radiusKm * 100, ha, fire);
}

/**
 * Whole districts are counted at zoom 11: within 0.4% of the zoom 12 total in Swat and in
 * Ariquemes, Brazil, with a quarter of the tiles. At zoom 10 up to 14% of the loss has no year.
 */
const AREA_ZOOM = 11;
/** About 400 by 400 km at the equator, 250 by 250 km at 50 degrees north. */
export const MAX_AREA_TILES = 400;

type Point = [x: number, y: number];
export interface AreaTiles { rings: Point[][]; tiles: Point[] }

/** A polygon in whole-world pixels at zoom 11 and the tiles its box covers; null when there are too many to read. */
export function areaTiles(geometry: AoiGeometry): AreaTiles | null {
  const world = 2 ** AREA_ZOOM * TILE;
  const rings = (geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates).flat().map((ring) => ring.map((p): Point => {
    const s = Math.sin((p[1]! * Math.PI) / 180);
    return [((p[0]! + 180) / 360) * world, (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * world];
  }));
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const [x, y] of rings.flat()) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  [x0, x1, y0, y1] = [x0, x1, y0, y1].map((v) => Math.floor(v / TILE)) as [number, number, number, number];
  if ((x1 - x0 + 1) * (y1 - y0 + 1) > MAX_AREA_TILES) return null;
  const tiles: Point[] = [];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) tiles.push([x, y]);
  return { rings, tiles };
}

/** Hectares in a zoom 11 pixel of a tile's row. */
export function rowHa(tileY: number, row: number): number {
  const world = 2 ** AREA_ZOOM * TILE;
  const m = EARTH_M / world / Math.cosh(Math.PI * (1 - (2 * (tileY * TILE + row + 0.5)) / world));
  return (m * m) / 10_000;
}

/** Add one tile's lost area to `ha`, counting the pixels where the mask is opaque; true when any was found. */
export function countMasked(px: Uint8ClampedArray, mask: Uint8ClampedArray, tileY: number, ha: number[]): boolean {
  let found = false;
  for (let j = 0; j < TILE; j++) {
    const pixelHa = rowHa(tileY, j);
    for (let k = j * TILE * 4; k < (j + 1) * TILE * 4; k += 4) {
      const y = px[k + 2]! - 1;
      if (px[k + 3] === 0 || mask[k + 3]! < 128 || y < 0 || y >= ha.length) continue;
      ha[y]! += (pixelHa * px[k]!) / 255;
      found = true;
    }
  }
  return found;
}

/** Tree cover lost each year inside a polygon, such as a district; null when it is too large. */
export async function fetchLossIn(geometry: AoiGeometry, signal?: AbortSignal): Promise<LossHere | null> {
  const area = areaTiles(geometry);
  if (!area) return null;
  const ha = noYears(), fire = noYears();
  let areaHa = 0;
  const queue = [...area.tiles];
  const work = async () => {
    for (let next = queue.pop(); next; next = queue.pop()) {
      const [tx, ty] = next;
      const ctx = new OffscreenCanvas(TILE, TILE).getContext("2d", { willReadFrequently: true })!;
      for (const ring of area.rings) { ring.forEach(([x, y], i) => ctx[i ? "lineTo" : "moveTo"](x - tx * TILE, y - ty * TILE)); ctx.closePath(); }
      ctx.fill("evenodd");
      const mask = ctx.getImageData(0, 0, TILE, TILE).data;
      let here = 0;
      for (let k = 3; k < mask.length; k += 4) if (mask[k]! >= 128) here += rowHa(ty, Math.floor(k / 4 / TILE));
      if (!here) continue; // in the box but outside the district
      areaHa += here;
      const px = await tilePixels(LOSS_TILES, AREA_ZOOM, tx, ty, signal);
      if (!px || !countMasked(px, mask, ty, ha)) continue;
      const burned = await tilePixels(FIRE_TILES, AREA_ZOOM, tx, ty, signal);
      if (burned) countMasked(burned, mask, ty, fire);
    }
  };
  await Promise.all(Array.from({ length: 8 }, work));
  return summary(null, areaHa, ha, fire);
}

/** Loss in the last five years against the five before, in words; null when there is too little to compare. */
export function lossTrend(byYear: { year: number; ha: number }[]): string | null {
  const sum = (from: number, to: number) => byYear.filter((y) => y.year >= from && y.year <= to).reduce((a, y) => a + y.ha, 0);
  const recent = sum(LOSS_LAST - 4, LOSS_LAST), before = sum(LOSS_LAST - 9, LOSS_LAST - 5);
  const total = sum(LOSS_FIRST, LOSS_LAST);
  if (total < 1) return null;
  if (recent + before < 0.1 * total) return "mostly in the past: little since 2016";
  if (before < 0.5) return recent > 0.5 * total ? "nearly all of it in the last five years" : "back again in 2021–2025 after a quiet 2016–2020";
  if (recent < 0.05 * before) return "stopped lately: almost none in 2021–2025";
  const ratio = recent / before;
  if (ratio > 1.25) return `faster lately: ${ratio.toFixed(1)} times as much in 2021–2025 as in 2016–2020`;
  if (ratio < 0.8) return `slower lately: ${Math.round((1 - ratio) * 100)}% less in 2021–2025 than in 2016–2020`;
  return "about as fast in 2021–2025 as in 2016–2020";
}
