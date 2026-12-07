import { describe, expect, it } from "vitest";

import { riverWarning } from "./brief";
import type { River } from "./river";
import { type Station, judge, weekOf } from "./riverWatch";

const station: Station = {
  river: "Indus", place: "Sukkur", country: "Pakistan", lat: 27.7, lon: 68.85,
  weeks: Array.from({ length: 53 }, () => [2000, 3000, 4000] as [number, number, number]),
  yearlyPeak: 17000, record: { date: "2010-08-08", q: 30000 }, from: "1997",
};
const days = (qs: number[], high = qs) => qs.map((q, i) => ({ date: `2026-12-${String(7 + i).padStart(2, "0")}`, q, low: q, high: high[i]! }));

describe("river watch", () => {
  it("counts weeks from 1 January and keeps 31 December in the last week", () => {
    expect(weekOf("2026-01-01")).toBe(0);
    expect(weekOf("2026-12-31")).toBe(52);
  });

  it("puts a forecast flood peak before today's flow", () => {
    expect(judge(station, days([3000, 9000, 18000]))!.level).toBe("flood");
    expect(judge(station, days([3000, 9000], [3000, 17500]))!.level).toBe("watch");
    expect(judge(station, days([7000, 6000]))!.level).toBe("high");
    expect(judge(station, days([3000, 3100]))!.level).toBe("normal");
    expect(judge(station, [])).toBeNull();
  });

  it("warns a saved place only when its river heads for the yearly peak", () => {
    const river = (qs: number[], high = qs): River => ({ lat: 0, lon: 0, km: 4.2, history: [], forecast: days(qs, high), usualNow: { p10: 1, p50: 2, p90: 3 }, yearlyPeak: 17000, record: station.record, from: "1997" });
    expect(riverWarning(river([3000, 18000]))?.text).toMatch(/^River flood peak: the river nearby, 4 km away, is forecast/);
    expect(riverWarning(river([3000], [17000]))?.text).toMatch(/^River worth watching/);
    expect(riverWarning(river([3000, 9000]))).toBeNull();
    expect(riverWarning(null)).toBeNull();
  });
});
