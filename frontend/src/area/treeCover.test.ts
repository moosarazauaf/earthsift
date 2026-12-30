import { describe, expect, it } from "vitest";

import { areaRows, circleRows, coveredLat, fetchTreeCover2000, hansenTile } from "./treeCover";

describe("tree cover 2000 files", () => {
  it("names the 10° file by its north-west corner", () => {
    expect(hansenTile(-9.9, -63)).toBe("00N_070W");
    expect(hansenTile(-12, -62)).toBe("10S_070W");
    expect(hansenTile(35.24, 72.46)).toBe("40N_070E");
    expect(hansenTile(51.5, -77)).toBe("60N_080W");
  });

  it("answers no trees outside the files' 80° N to 60° S without a request", async () => {
    expect([coveredLat(79.99), coveredLat(80), coveredLat(-60), coveredLat(-60.01)]).toEqual([true, false, true, false]);
    // Svalbard's north tip and Antarctica: any request would fail, so a quick 0 proves none was made.
    expect(await fetchTreeCover2000(80.5, 20)).toBe(0);
    expect(await fetchTreeCover2000(-75, 0)).toBe(0);
  });

  it("samples a district only inside its outline, leaving out holes and cutting at file edges", () => {
    const box = (w: number, s: number, e: number, n: number) => [[w, s], [e, s], [e, n], [w, n], [w, s]];
    const rows = areaRows({ type: "MultiPolygon", coordinates: [[box(9, 1, 11, 5), box(9.2, 2, 9.4, 4)], [box(12, 1, 13, 2)]] }, 4);
    const at = (lat: number) => rows.filter((r) => r.lat === lat).map((r) => [r.tile, r.west, r.east]);
    expect(at(1.5)).toEqual([["10N_000E", 9, 10], ["10N_010E", 10, 11], ["10N_010E", 12, 13]]);
    expect(at(2.5)).toEqual([["10N_000E", 9, 9.2], ["10N_000E", 9.4, 10], ["10N_010E", 10, 11]]);
    expect(at(4.5)).toHaveLength(2);
  });

  it("samples rows across the circle and cuts them at file edges", () => {
    const rows = circleRows(0.02, 9.98, 5, 30);
    expect(new Set(rows.map((r) => r.lat)).size).toBe(30);
    // The circle crosses 10° E and the equator: four files.
    expect(new Set(rows.map((r) => r.tile))).toEqual(new Set(["10N_000E", "10N_010E", "00N_000E", "00N_010E"]));
    for (const r of rows) expect(Math.floor(r.west / 10)).toBe(Math.floor((r.east - 1e-9) / 10));
    // A row next to the centre spans nearly the full diameter: about 0.09° of longitude near the equator.
    const near = rows.reduce((a, r) => (Math.abs(r.lat - 0.02) < Math.abs(a.lat - 0.02) ? r : a)).lat;
    const width = rows.filter((r) => r.lat === near).reduce((a, r) => a + r.east - r.west, 0);
    expect(width).toBeCloseTo(10 / 111.32, 2);
  });
});
