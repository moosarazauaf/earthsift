import { describe, expect, it } from "vitest";

import { change, haShort, rank } from "./forestWatch";

const set = (rows: { name: string; ha: number[] }[]) => ({ first: 2001, last: 2010, source: "", rows: rows.map((r) => ({ ...r, at: [0, 0] as [number, number] })) });

describe("forest watch ranking", () => {
  it("ranks by the last five years and drops places with no loss", () => {
    const r = rank(set([
      { name: "Old loss", ha: [100, 100, 100, 100, 100, 1, 1, 1, 1, 1] },
      { name: "New loss", ha: [0, 0, 0, 0, 0, 10, 10, 10, 10, 10] },
      { name: "None", ha: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
    ]));
    expect(r.map((x) => x.name)).toEqual(["New loss", "Old loss"]);
    expect(r[0]).toMatchObject({ recent: 50, before: 0, total: 50, worstYear: 2006 });
    expect(r[1]).toMatchObject({ recent: 5, before: 500, total: 505, worstYear: 2001 });
  });

  it("gives the fire share of the last five years where the table has it", () => {
    const r = rank({ first: 2001, last: 2010, source: "", rows: [
      { name: "Burned", at: [0, 0], ha: [0, 0, 0, 0, 0, 10, 10, 10, 10, 10], fire: [0, 0, 0, 0, 0, 8, 8, 8, 8, 8] },
      { name: "No fire data", at: [0, 0], ha: [0, 0, 0, 0, 0, 1, 1, 1, 1, 1] },
    ] });
    expect(r[0]!.fireShare).toBeCloseTo(0.8);
    expect(r[1]!.fireShare).toBeNull();
  });

  it("describes the change on the five years before", () => {
    expect(change({ recent: 30, before: 10 })).toBe("↑ 3.0×");
    expect(change({ recent: 6, before: 10 })).toBe("↓ 40%");
    expect(change({ recent: 10, before: 10 })).toBe("≈");
    expect(change({ recent: 10, before: 0 })).toBe("new");
  });

  it("writes hectares short", () => {
    expect(haShort(29_559_676)).toBe("29.6 Mha");
    expect(haShort(52_400)).toBe("52 kha");
    expect(haShort(1_234)).toBe("1.2 kha");
    expect(haShort(55.6)).toBe("56 ha");
  });
});
