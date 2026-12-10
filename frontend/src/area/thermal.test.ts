import { describe, expect, it } from "vitest";

import { warnings } from "./outlook";
import { feelsDays, parseFeelsPoint, stressOf } from "./thermal";

describe("cold and heat", () => {
  it("bands feels-like on the heat index and wind chill scales", () => {
    expect([55, 40, 33, 28, 20, 5, -5, -15, -30].map(stressOf)).toEqual(["extreme heat", "danger heat", "heat", "warm", "comfortable", "chilly", "cold", "severe cold", "extreme cold"]);
    expect(stressOf(39)).toBe("danger heat");
    expect(stressOf(-10)).toBe("severe cold");
  });

  it("finds each full day's coldest and hottest hour", () => {
    const hours = Array.from({ length: 30 }, (_, i) => ({ time: `2026-12-${10 + Math.floor(i / 24)}T${String(i % 24).padStart(2, "0")}:00`, temp: 0, feels: i === 6 ? -9 : i === 14 ? 12 : 3, wind: null, humidity: null }));
    const days = feelsDays(hours);
    expect(days).toHaveLength(1);
    expect([days[0]!.coldest.time, days[0]!.hottest.time]).toEqual(["2026-12-10T06:00", "2026-12-10T14:00"]);
  });

  it("keeps hours with both temperatures", () => {
    const p = parseFeelsPoint({ hourly: { time: ["2026-12-10T00:00", "2026-12-10T01:00"], temperature_2m: [2, null], apparent_temperature: [-3, -4] } });
    expect(p.hours).toEqual([{ time: "2026-12-10T00:00", temp: 2, feels: -3, wind: null, humidity: null }]);
  });

  it("warns of severe cold at feels like -10 °C or lower", () => {
    const day = (feelsMin: number | null) => ({ date: "2026-12-11", rain: 0, tmax: 5, tmin: 1, feels: 3, feelsMin, gust: 10, et0: 0.5, aqi: null });
    expect(warnings([day(-12)]).map((w) => w.kind)).toEqual(["cold"]);
    expect(warnings([day(-9)])).toEqual([]);
    expect(warnings([day(null)])).toEqual([]);
  });
});
