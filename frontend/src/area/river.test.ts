import { describe, expect, it } from "vitest";

import { type FlowDay, flowWords, parseForecast, parseHistory, peaks, pickCell, usualFor } from "./river";

// 20 years of a river that runs at 100 in December and peaks at 1000 + year in August.
const history: FlowDay[] = [];
for (let y = 2000; y < 2020; y++) for (let d = 0; d < 365; d++) {
  const date = new Date(Date.UTC(y, 0, 1 + d)).toISOString().slice(0, 10);
  history.push({ date, q: date.slice(5, 7) === "08" ? 1000 + (y - 2000) : 100 + (y % 3) });
}

describe("river flow", () => {
  it("takes the usual December flow from earlier years only", () => {
    const u = usualFor(history, "2020-12-06")!;
    expect(u.p10).toBe(100); expect(u.p90).toBe(102);
    expect(usualFor(history, "2000-12-06")).toBeNull();
  });

  it("finds the typical yearly peak and the record", () => {
    const { yearlyPeak, record } = peaks(history);
    expect(yearlyPeak).toBe(1010);
    expect(record).toEqual({ date: "2019-08-01", q: 1019 });
  });

  it("says how today compares", () => {
    const u = { p10: 100, p50: 101, p90: 102 };
    expect(flowWords(101, u).level).toBe("normal");
    expect(flowWords(120, u).level).toBe("above");
    expect(flowWords(400, u).level).toBe("high");
    expect(flowWords(50, u).level).toBe("below");
  });

  it("picks the cell on the river and ignores dry ground", () => {
    const cell = (lat: number, q: (number | null)[]) => ({ latitude: lat, longitude: 70, daily: { river_discharge: q } });
    expect(pickCell([cell(30, [0.2, 0.3]), cell(30.05, [700, null, 720]), cell(30.1, [5])])).toEqual({ lat: 30.05, lon: 70, q: 710 });
    expect(pickCell([cell(30, [0.2]), cell(30.05, [null])])).toBeNull();
  });

  it("drops days the model has no value for", () => {
    expect(parseHistory({ daily: { time: ["1996-12-31", "1997-01-01"], river_discharge: [null, 5] } })).toEqual([{ date: "1997-01-01", q: 5 }]);
    expect(parseForecast({ daily: { time: ["2026-12-06"], river_discharge_median: [7], river_discharge_min: [6], river_discharge_max: [9] } }))
      .toEqual([{ date: "2026-12-06", q: 7, low: 6, high: 9 }]);
  });
});
