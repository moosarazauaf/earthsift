/**
 * Tree cover in 2000 around a point or in a district: the share with at least 30%
 * canopy, the same threshold the loss layer counts from (Hansen et al. 2013,
 * Global Forest Change v1.13, treecover2000, 30 m, read straight from the
 * University of Maryland's files on Google Cloud).
 *
 * The files are 10° squares stored one 40,000-pixel row per strip, so a
 * whole 10 km window would cost about 4 MB. Instead 30 evenly spaced rows
 * across the circle are read in parallel (about 0.4 MB, 4 to 6 s); against
 * every row the share differed by 0.1 percentage points at Ariquemes, Brazil.
 *
 * A district takes 120 rows: against 960 rows the tree cover was within 1.5% in
 * Swat, Butte County and Ariquemes, where 60 rows were up to 6% off in Swat.
 */
import { type GeoTIFFImage, fromUrl } from "geotiff";

import type { AoiGeometry } from "../app/types";

const BASE = "https://storage.googleapis.com/earthenginepartners-hansen/GFC-2025-v1.13/Hansen_GFC-2025-v1.13_treecover2000_";
const RES = 0.00025;
const ROWS = 30, AREA_ROWS = 120;
const KM_PER_DEG = 111.32;
export const CANOPY_MIN = 30;

/** The 10° file holding a point, named by its north-west corner: "00N_070W" holds 0° to 10° S, 70° to 60° W. */
export function hansenTile(lat: number, lon: number): string {
  const n = Math.floor(lat / 10) * 10 + 10, w = Math.floor(lon / 10) * 10;
  return `${String(Math.abs(n)).padStart(2, "0")}${n >= 0 ? "N" : "S"}_${String(Math.abs(w)).padStart(3, "0")}${w >= 0 ? "E" : "W"}`;
}

/** The files cover 80° N to 60° S; beyond that there are no trees, and no file to ask. */
export const coveredLat = (lat: number) => lat < 80 && lat >= -60;

export interface RowPiece { tile: string; lat: number; west: number; east: number }

/** One row from west to east, cut where it crosses from one 10° file into the next. */
function cutRow(lat: number, west: number, east: number): RowPiece[] {
  const out: RowPiece[] = [];
  while (west < east) {
    const edge = Math.min(east, Math.floor(west / 10) * 10 + 10);
    out.push({ tile: hansenTile(lat, west), lat, west, east: edge });
    west = edge;
  }
  return out;
}

/** The sampled rows across a circle. */
export function circleRows(lat: number, lon: number, radiusKm: number, rows = ROWS): RowPiece[] {
  const out: RowPiece[] = [];
  for (let k = 0; k < rows; k++) {
    const dy = -radiusKm + (2 * radiusKm * (k + 0.5)) / rows;
    const rowLat = lat + dy / KM_PER_DEG;
    const half = Math.sqrt(radiusKm * radiusKm - dy * dy) / (KM_PER_DEG * Math.cos((rowLat * Math.PI) / 180));
    out.push(...cutRow(rowLat, lon - half, lon + half));
  }
  return out;
}

/** The sampled rows across a polygon, only where they are inside it (even-odd, so holes are left out). */
export function areaRows(geometry: AoiGeometry, rows = AREA_ROWS): RowPiece[] {
  const rings = (geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates).flat();
  let south = Infinity, north = -Infinity;
  for (const p of rings.flat()) { south = Math.min(south, p[1]!); north = Math.max(north, p[1]!); }
  const out: RowPiece[] = [];
  for (let k = 0; k < rows; k++) {
    const lat = south + ((north - south) * (k + 0.5)) / rows;
    const xs: number[] = [];
    for (const ring of rings) ring.forEach((p, i) => {
      const [x1, y1] = p as [number, number], [x2, y2] = ring[(i + 1) % ring.length] as [number, number];
      if (y1 > lat !== y2 > lat) xs.push(x1 + ((lat - y1) / (y2 - y1)) * (x2 - x1));
    });
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) out.push(...cutRow(lat, xs[i]!, xs[i + 1]!));
  }
  return out;
}

const files = new Map<string, Promise<GeoTIFFImage>>();
function image(tile: string): Promise<GeoTIFFImage> {
  let hit = files.get(tile);
  if (!hit) {
    // Every 10° square from 80° N to 60° S has a file, so a failure is a network error: forget it and let the card say so.
    // Small blocks: geotiff then merges the 30 rows' reads into a handful of requests (about 5, against 97 by default).
    hit = fromUrl(`${BASE}${tile}.tif`, { blockSize: 16_384 } as unknown as Parameters<typeof fromUrl>[1]).then((t) => t.getImage());
    hit.catch(() => files.delete(tile));
    files.set(tile, hit);
  }
  return hit;
}

/** Share of the circle (0 to 1) with at least 30% tree canopy in 2000. */
export const fetchTreeCover2000 = (lat: number, lon: number, radiusKm = 5, signal?: AbortSignal) => treeShare(circleRows(lat, lon, radiusKm), signal);

/** Share of a polygon, such as a district, with at least 30% tree canopy in 2000. */
export const fetchTreeCoverIn = (geometry: AoiGeometry, signal?: AbortSignal) => treeShare(areaRows(geometry), signal);

async function treeShare(pieces: RowPiece[], signal?: AbortSignal): Promise<number> {
  const counts = await Promise.all(pieces.map(async (p): Promise<[number, number]> => {
    const width = Math.cos((p.lat * Math.PI) / 180); // pixels narrow towards the poles
    const c0 = Math.floor((p.west - Math.floor(p.west / 10) * 10) / RES);
    const c1 = Math.max(c0 + 1, Math.min(40_000, Math.ceil((p.east - Math.floor(p.west / 10) * 10) / RES)));
    if (!coveredLat(p.lat)) return [(c1 - c0) * width, 0];
    const img = await image(p.tile);
    signal?.throwIfAborted();
    const row = Math.min(39_999, Math.floor((Math.floor(p.lat / 10) * 10 + 10 - p.lat) / RES));
    const [data] = (await img.readRasters({ window: [c0, row, c1, row + 1], signal })) as unknown as ArrayLike<number>[];
    let trees = 0;
    for (let i = 0; i < data!.length; i++) if (data![i]! >= CANOPY_MIN) trees++;
    return [data!.length * width, trees * width];
  }));
  const [all, trees] = counts.reduce<[number, number]>(([a, t], [x, y]) => [a + x, t + y], [0, 0]);
  return all ? trees / all : 0;
}
