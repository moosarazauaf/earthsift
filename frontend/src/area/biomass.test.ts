import { describe, expect, it } from "vitest";

import { BIOMASS_YEARS, MAX_AREA_PIXELS, areaWindow, biomassChange, circleWindow } from "./biomass";

const y = (mean: number, sd: number) => ({ year: 2005, mean, sd });

describe("biomass here", () => {
  it("has one year per band of the CCI v7 file", () => expect(BIOMASS_YEARS).toHaveLength(18));

  it("judges change by the producers' rule, on values read from the maps", () => {
    expect(biomassChange(y(222, 56), y(112, 26))).toBe("loss"); // Harz dieback, Germany
    expect(biomassChange(y(75, 31), y(12, 6))).toBe("loss"); // Bootleg fire, Oregon
    expect(biomassChange(y(54, 19), y(51, 15))).toBe("unclear"); // Ariquemes, Brazil
    expect(biomassChange(y(65, 25), y(115, 32))).toBe("likely gain"); // Riau, Sumatra
    expect(biomassChange(y(100, 10), y(85, 10))).toBe("likely loss");
    expect(biomassChange(y(10, 2), y(40, 5))).toBe("gain");
    expect(biomassChange(y(0, 0), y(0, 0))).toBe("unclear");
  });

  it("takes the 1 km pixels inside the circle, at any latitude", () => {
    for (const [lat, lon] of [[0, 20], [51.78, 10.6], [-33, 151]] as const) {
      const { window: [c0, r0, c1, r1], inside } = circleWindow(lat, lon, 5);
      const pixelKm2 = 1.1132 ** 2 * Math.cos((lat * Math.PI) / 180);
      expect(Math.abs(inside.length * pixelKm2 - Math.PI * 25) / (Math.PI * 25)).toBeLessThan(0.12); // about 60 whole pixels, so the count is coarse; totals use the true circle area
      expect(Math.max(...inside)).toBeLessThan((c1 - c0) * (r1 - r0));
    }
    expect(circleWindow(0, 179.99, 5).window[2]).toBe(36_000);
  });

  it("takes the 1 km pixels inside a district and sums their area", () => {
    // A 0.5 by 0.5 degree square at 30 N: 50 by 50 pixels, about 2,680 km².
    const square = { type: "Polygon" as const, coordinates: [[[70, 30], [70.5, 30], [70.5, 30.5], [70, 30.5], [70, 30]]] };
    const box = areaWindow(square)!;
    expect(box.window).toEqual([25_000, 5_950, 25_050, 6_000]);
    expect(box.inside).toHaveLength(2_500);
    expect(Math.abs(box.ha / 100 - 2_680) / 2_680).toBeLessThan(0.01);
    const half = { type: "Polygon" as const, coordinates: [[[70, 30], [70.5, 30], [70, 30.5], [70, 30]]] };
    expect(Math.abs(areaWindow(half)!.inside.length - 1_250)).toBeLessThan(60);
    const huge = { type: "Polygon" as const, coordinates: [[[0, 0], [5, 0], [5, 5], [0, 5], [0, 0]]] };
    expect(500 * 500).toBeGreaterThan(MAX_AREA_PIXELS);
    expect(areaWindow(huge)).toBeNull();
  });
});
