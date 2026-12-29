import { describe, expect, it } from "vitest";

import { LOSS_LAST, areaTiles, countLoss, countMasked, lossColour, lossTileUrl, lossTrend, recolourLoss, rowHa } from "./forestLoss";

describe("tree cover loss tiles", () => {
  it("colours early loss pale yellow and recent loss deep red", () => {
    expect(lossColour(2001)).toEqual([255, 230, 140]);
    expect(lossColour(2025)).toEqual([170, 0, 60]);
    expect(lossColour(1990)).toEqual([255, 230, 140]);
  });

  it("reads the year from blue and the share of loss from red", () => {
    // Full loss in 2025, a little loss in 2002, nothing, and loss before the chosen period.
    const px = new Uint8ClampedArray([255, 0, 25, 255, 4, 0, 2, 255, 0, 0, 0, 0, 255, 0, 3, 255]);
    recolourLoss(px, 2002);
    expect([...px.slice(0, 4)]).toEqual([...lossColour(2025), 255]);
    expect(px[7]).toBeGreaterThan(70);
    expect(px[7]).toBeLessThan(110);
    expect(px[11]).toBe(0);
    expect([...px.slice(12, 16)]).toEqual([...lossColour(2003), 255]);
    const fixed = new Uint8ClampedArray([255, 0, 25, 255]);
    recolourLoss(fixed, 2001, [255, 120, 0]);
    expect([...fixed]).toEqual([255, 120, 0, 255]);
    const early = new Uint8ClampedArray([255, 0, 1, 255]);
    recolourLoss(early, 2010);
    expect(early[3]).toBe(0);
  });

  it("asks the server only for the chosen years", () => {
    expect(lossTileUrl(2016)).toContain(`start_year=2016&end_year=${LOSS_LAST}&tree_cover_density_threshold=30`);
  });
});

describe("tree cover loss around a point", () => {
  it("counts only pixels inside the circle, by year, scaled by the share lost", () => {
    const px = new Uint8ClampedArray(512 * 512 * 4);
    const put = (i: number, j: number, r: number, year: number) => { const k = (j * 512 + i) * 4; px[k] = r; px[k + 2] = year - 2000; px[k + 3] = 255; };
    put(10, 10, 255, 2005); // inside
    put(11, 10, 128, 2005); // inside, half lost
    put(12, 10, 255, 2024); // inside
    put(400, 400, 255, 2005); // far outside
    const ha = new Array(25).fill(0);
    countLoss(px, 0, 0, 10, 10, 5, 0.04, ha);
    expect(ha[4]).toBeCloseTo(0.04 + 0.04 * 128 / 255);
    expect(ha[23]).toBeCloseTo(0.04);
    expect(ha.reduce((a, b) => a + b, 0)).toBeCloseTo(0.04 * (2 + 128 / 255));
  });

  it("counts a district only inside its mask, with the pixel size of its latitude", () => {
    const px = new Uint8ClampedArray(512 * 512 * 4), mask = new Uint8ClampedArray(512 * 512 * 4);
    const put = (k: number, share: number, year: number, inside: number) => { px[k * 4] = share; px[k * 4 + 2] = year; px[k * 4 + 3] = 255; mask[k * 4 + 3] = inside; };
    put(0, 255, 5, 255); put(1, 51, 5, 255); put(2, 255, 5, 0); put(3, 255, 0, 255); // whole, a fifth, outside, no year
    const ha = new Array<number>(25).fill(0);
    expect(countMasked(px, mask, 1024, ha)).toBe(true);
    expect(rowHa(1024, 0)).toBeCloseTo(0.146, 3); // 38.2 m at the equator
    expect(ha[4]).toBeCloseTo(rowHa(1024, 0) * 1.2);
    expect(ha.reduce((a, b) => a + b, 0)).toBeCloseTo(ha[4]!);
    expect(countMasked(px, new Uint8ClampedArray(512 * 512 * 4), 1024, ha)).toBe(false);
  });

  it("covers a district's box with tiles, unless it is too large", () => {
    const box = (d: number) => ({ type: "Polygon" as const, coordinates: [[[0.01, 0.01], [d, 0.01], [d, d], [0.01, d], [0.01, 0.01]]] });
    expect(areaTiles(box(0.3))!.tiles).toEqual([[1024, 1022], [1025, 1022], [1024, 1023], [1025, 1023]]);
    expect(areaTiles(box(6))).toBeNull();
  });

  it("describes the recent trend", () => {
    const years = (recent: number, before: number) => Array.from({ length: 25 }, (_, i) => ({ year: 2001 + i, ha: 2001 + i >= 2021 ? recent : 2001 + i >= 2016 ? before : 0 }));
    expect(lossTrend(years(30, 10))).toMatch(/^faster lately: 3\.0 times/);
    expect(lossTrend(years(5, 10))).toMatch(/^slower lately: 50% less/);
    expect(lossTrend(years(10, 10))).toMatch(/^about as fast/);
    expect(lossTrend(years(0.2, 10))).toBe("stopped lately: almost none in 2021–2025");
    expect(lossTrend(years(0, 0))).toBeNull();
    const old = (recent: number) => Array.from({ length: 25 }, (_, i) => ({ year: 2001 + i, ha: i < 10 ? 10 : 2001 + i >= 2021 ? recent : 0 }));
    expect(lossTrend(old(0.5))).toBe("mostly in the past: little since 2016");
    expect(lossTrend(old(10))).toBe("back again in 2021–2025 after a quiet 2016–2020");
    expect(lossTrend(years(10, 0))).toBe("nearly all of it in the last five years");
  });
});
