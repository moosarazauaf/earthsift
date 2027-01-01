import { describe, expect, it } from "vitest";

import { coarseNote, coverCsv, coverShares, thinMap } from "./cover";

describe("land cover table", () => {
  it("counts only mapped pixels inside the area and writes every class to the CSV", () => {
    // Three cropland, one built-up, one unmapped, one water pixel outside the area.
    const shares = coverShares(new Uint8Array([40, 40, 50, 40, 0, 80]), new Uint8Array([1, 1, 1, 1, 1, 0]), 0.01);
    expect(shares.map((s) => [s.name, s.share])).toEqual([["Cropland", 0.75], ["Built-up", 0.25]]);
    const lines = coverCsv("Layyah,\nPunjab", shares, 20).trimEnd().split("\n");
    expect(lines[0]).toBe("# Land cover of Layyah, Punjab, 2021");
    expect(lines[1]).toContain("read at 20 m");
    expect(coverCsv("x", shares, 160)).toContain(coarseNote(160).trim());
    expect(lines.slice(3)).toEqual(["class_code,class,hectares,percent", "40,Cropland,0.03,75.00", "50,Built-up,0.01,25.00"]);
  });

  it("draws the map on a coarser grid whose corner differs from the counting grid", () => {
    const fine = { epsg: 32643, res: 10, west: 20, north: 40, width: 4, height: 4 };
    const coarse = { epsg: 32643, res: 20, west: 0, north: 40, width: 3, height: 2 };
    const map = Uint8Array.from({ length: 16 }, (_, i) => i + 1);
    // Left column lies outside the fine grid; the others take the pixel under their centre.
    expect([...thinMap(map, fine, coarse)]).toEqual([0, 6, 8, 0, 14, 16]);
  });
});
