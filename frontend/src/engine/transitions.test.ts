import { describe, expect, it } from "vitest";

import { classTotals, crossTab, swaps, transitionsCsv } from "./transitions";

describe("land cover change", () => {
  // Crops 5, built 7, rangeland 11, clouds 10. The last pixel is outside the area.
  const first = new Uint8Array([5, 5, 5, 5, 7, 11, 10, 0, 5]);
  const last = new Uint8Array([7, 7, 7, 5, 5, 11, 5, 5, 7]);
  const cells = crossTab(first, last, new Uint8Array([1, 1, 1, 1, 1, 1, 1, 1, 0]), 2);

  it("counts each pair of classes, leaving out clouds, gaps and land outside the area", () => {
    expect(cells[0]).toEqual({ from: 5, to: 7, ha: 6 });
    expect(cells.reduce((a, c) => a + c.ha, 0)).toBe(12);
  });

  it("pairs each change with the change back, once", () => {
    expect(swaps(cells)).toEqual([{ from: 5, to: 7, ha: 6, back: 2 }]);
    // Equal both ways is still listed once.
    expect(swaps([{ from: 2, to: 11, ha: 4 }, { from: 11, to: 2, ha: 4 }])).toEqual([{ from: 2, to: 11, ha: 4, back: 4 }]);
  });

  it("totals each class in both years", () => {
    expect(classTotals(cells)).toEqual(expect.arrayContaining([{ code: 5, first: 8, last: 4 }, { code: 7, first: 2, last: 6 }, { code: 11, first: 2, last: 2 }]));
  });

  it("writes every pair to the CSV, with a warning when read coarsely", () => {
    const t = { firstYear: 2017, lastYear: 2023, resolution: 80, cells };
    expect(transitionsCsv("Lahore", t)).toContain("class_2017,class_2023,hectares\nCrops,Built area,6.00\n");
    expect(transitionsCsv("Lahore", t)).toContain("At 80 m");
    expect(transitionsCsv("Lahore", { ...t, resolution: 40 })).not.toContain("At 40 m");
  });
});
