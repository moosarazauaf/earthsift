import { describe, expect, it } from "vitest";

import { circleRows, hansenTile } from "./treeCover";

describe("tree cover 2000 files", () => {
  it("names the 10° file by its north-west corner", () => {
    expect(hansenTile(-9.9, -63)).toBe("00N_070W");
    expect(hansenTile(-12, -62)).toBe("10S_070W");
    expect(hansenTile(35.24, 72.46)).toBe("40N_070E");
    expect(hansenTile(51.5, -77)).toBe("60N_080W");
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
