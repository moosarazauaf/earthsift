import { describe, expect, it } from "vitest";

import { components, fieldCsv } from "./wind";
import { beaufort, compass, parseWindHours, rose, windCsv } from "./windPoint";

describe("wind at a place", () => {
  const hours = parseWindHours({ hourly: { time: ["2026-12-02T00:00", "2026-12-02T01:00", "2026-12-02T02:00", "x"], wind_speed_10m: [10, 0.4, 30, null], wind_gusts_10m: [20, 2, 45, 1], wind_direction_10m: [350, 90, 225, 1] } });

  it("keeps only complete hours", () => {
    expect(hours).toHaveLength(3);
    expect(parseWindHours(null)).toEqual([]);
  });

  it("names directions and strengths", () => {
    expect([compass(350), compass(0), compass(225), compass(-10)]).toEqual(["N", "N", "SW", "N"]);
    expect([beaufort(0.5), beaufort(30), beaufort(200)]).toEqual(["Calm", "Fresh breeze", "Hurricane force"]);
  });

  it("builds the rose from moving air only", () => {
    const r = rose(hours);
    expect(r[0]).toBe(0.5);
    expect(r[5]).toBe(0.5);
    expect(r.reduce((a, b) => a + b, 0)).toBe(1);
  });

  it("writes a CSV with its source", () => {
    const csv = windCsv(hours, 31.5, 74.3, "Lahore").split("\n");
    expect(csv[1]).toContain("Open-Meteo");
    expect(csv[3]).toBe("2026-12-02T00:00,10,20,350,N");
  });
});

describe("the world wind grid", () => {
  it("writes every node with its speed in km/h and where the wind comes from", () => {
    const u = new Float32Array(14 * 36), v = new Float32Array(14 * 36);
    [u[0], v[0]] = components(10, 270); // a 10 m/s westerly at 60 S, 180 W
    const rows = fieldCsv({ u, v, time: "2026-12-02T10:00" }).trim().split("\n");
    expect(rows).toHaveLength(3 + 14 * 36);
    expect(rows[3]).toBe("-60,-180,36.0,270");
  });
});
