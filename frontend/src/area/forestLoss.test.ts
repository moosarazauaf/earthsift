import { describe, expect, it } from "vitest";

import { LOSS_LAST, lossColour, lossTileUrl, recolourLoss } from "./forestLoss";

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
    const early = new Uint8ClampedArray([255, 0, 1, 255]);
    recolourLoss(early, 2010);
    expect(early[3]).toBe(0);
  });

  it("asks the server only for the chosen years", () => {
    expect(lossTileUrl(2016)).toContain(`start_year=2016&end_year=${LOSS_LAST}&tree_cover_density_threshold=30`);
  });
});
