/**
 * What land changed into between the first and last annual land-cover map
 * (Impact Observatory, 10 m), for every pair of classes. Published maps are
 * read and counted; nothing is classified here.
 */
import type { AoiGeometry } from "../app/types";
import { type EngineHooks, M2_PER_HA } from "./common";
import { buildGrid, projectAoi, rasterMask } from "./geo";
import { readOntoGrid } from "./raster";
import { CLASSES, COLLECTION, FIRST_YEAR, LAST_YEAR, lulcTiles } from "./urban";

/**
 * Reads a district of 5,000 km2 at 40 m. Against the full 10 m maps of Lahore and Swat the main changes
 * were within about 3% at 20 and 40 m; at 80 m some were 50% too high.
 */
const COUNT_PIXELS = 10_000_000;
const COARSE_M = 80;
const CLOUDS = 10;

export interface Cell { from: number; to: number; ha: number }
export interface Transitions { firstYear: number; lastYear: number; resolution: number; cells: Cell[] }
export interface TransitionsRequest { aoi: AoiGeometry }

/** Hectares for each pair of first and last class inside the mask; pixels without a class in either year are left out. */
export function crossTab(first: Uint8Array, last: Uint8Array, mask: Uint8Array, pixelHa: number): Cell[] {
  const counts = new Map<number, number>();
  for (let i = 0; i < first.length; i += 1) {
    const a = first[i]!, b = last[i]!;
    if (!mask[i] || !a || !b || a === CLOUDS || b === CLOUDS) continue;
    counts.set(a * 256 + b, (counts.get(a * 256 + b) ?? 0) + 1);
  }
  return [...counts].map(([k, n]) => ({ from: k >> 8, to: k & 255, ha: n * pixelHa })).sort((a, b) => b.ha - a.ha);
}

/** Pairs of classes with the change one way and the other, the largest net change first. */
export function swaps(cells: Cell[]): (Cell & { back: number })[] {
  const at = (from: number, to: number) => cells.find((c) => c.from === from && c.to === to)?.ha ?? 0;
  return cells
    .filter((c) => c.from !== c.to)
    .map((c) => ({ ...c, back: at(c.to, c.from) }))
    .filter((c) => c.ha > c.back || (c.ha === c.back && c.from < c.to))
    .sort((a, b) => b.ha - b.back - (a.ha - a.back));
}

/** Each class's area in the first and the last year, the largest change first. */
export function classTotals(cells: Cell[]): { code: number; first: number; last: number }[] {
  const codes = [...new Set(cells.flatMap((c) => [c.from, c.to]))];
  const sum = (key: "from" | "to", code: number) => cells.filter((c) => c[key] === code).reduce((a, c) => a + c.ha, 0);
  return codes.map((code) => ({ code, first: sum("from", code), last: sum("to", code) })).sort((a, b) => Math.abs(b.last - b.first) - Math.abs(a.last - a.first));
}

export const className = (code: number) => CLASSES[code]?.name ?? `Class ${code}`;
export const coarseChange = (resolution: number) => (resolution >= COARSE_M ? ` At ${resolution} m the changes can come out too high; choose a smaller area for a closer count.` : "");

export function transitionsCsv(label: string, t: Transitions): string {
  return [
    `# Land cover change in ${label.replace(/\s+/g, " ")}, ${t.firstYear} to ${t.lastYear}`,
    `# Source: Impact Observatory, Microsoft and Esri annual land cover v2 (10 m, CC BY 4.0), read at ${t.resolution} m by Earthsift`,
    `# Machine-learning maps: differences between years include classification errors. Small changes may not be real, and even a large one-way change can come from the maps rather than the land.${coarseChange(t.resolution)}`,
    `class_${t.firstYear},class_${t.lastYear},hectares`,
    ...t.cells.map((c) => `${className(c.from)},${className(c.to)},${c.ha.toFixed(2)}`),
  ].join("\n") + "\n";
}

export async function runTransitions(request: TransitionsRequest, hooks: EngineHooks): Promise<Transitions> {
  const aoi = projectAoi(request.aoi);
  const grid = buildGrid(aoi, 10, COUNT_PIXELS);
  const tiles = await lulcTiles(aoi.lonLatBounds, FIRST_YEAR, LAST_YEAR, hooks.signal);
  const read = async (year: number) => {
    const map = new Uint8Array(grid.width * grid.height);
    for (const tile of tiles.filter((t) => t.year === year)) {
      const part = await readOntoGrid(tile.href, COLLECTION, tile.epsg, grid, true, hooks.signal);
      for (let i = 0; i < map.length; i += 1) if (!map[i]) map[i] = part[i]!;
    }
    return map;
  };
  const [first, last] = await Promise.all([read(FIRST_YEAR), read(LAST_YEAR)]);
  const cells = crossTab(first, last, rasterMask(aoi.rings, grid), grid.res ** 2 / M2_PER_HA);
  if (!cells.length) throw new Error("The yearly land-cover maps do not cover this area.");
  return { firstYear: FIRST_YEAR, lastYear: LAST_YEAR, resolution: grid.res, cells };
}
