import { describe, expect, it } from "vitest";

import { airAdvice, airCsv, airDays, parseAirPoint } from "./airPoint";

const day = (date: string, aqi: (h: number) => number, pm25: number) =>
  Array.from({ length: 24 }, (_, h) => ({ time: `${date}T${String(h).padStart(2, "0")}:00`, aqi: aqi(h), pm25 }));

describe("air at a place", () => {
  it("keeps complete hours and works out local now from the offset", () => {
    const p = parseAirPoint({ utc_offset_seconds: 18000, hourly: { time: ["2026-12-04T10:00", "2026-12-04T11:00"], us_aqi: [200, null], pm2_5: [120, 130] } }, Date.parse("2026-12-04T05:30:00Z"));
    expect(p.hours).toEqual([{ time: "2026-12-04T10:00", aqi: 200, pm25: 120 }]);
    expect(p.now).toBe("2026-12-04T10");
    expect(parseAirPoint(null).hours).toEqual([]);
  });

  it("sums each full day against the WHO guideline, with its worst and cleanest hours", () => {
    const [d, ...rest] = airDays([...day("2026-12-04", (h) => 100 + h * 10, 75), ...day("2026-12-05", () => 50, 15).slice(0, 10)]);
    expect(rest).toEqual([]);
    expect(d!.overWho).toBe(5);
    expect(d!.peak.time).toBe("2026-12-04T23:00");
    expect(d!.cleanest.time).toBe("2026-12-04T06:00");
  });

  it("gives the EPA's advice by band, and writes a CSV with its source", () => {
    expect(airAdvice(40)).toMatch(/^Good/);
    expect(airAdvice(250)).toMatch(/N95/);
    expect(airAdvice(400)).toMatch(/^Hazardous/);
    const csv = airCsv(day("2026-12-04", () => 160, 70).slice(0, 1), 31.5, 74.3, "Lahore").split("\n");
    expect(csv[1]).toContain("CAMS");
    expect(csv[3]).toBe("2026-12-04T00:00,160,70,Unhealthy");
  });
});
