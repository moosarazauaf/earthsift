import { describe, expect, it } from "vitest";

import { briefLine, parseCurrent } from "./brief";

describe("a saved place's briefing", () => {
  it("reads the current values and writes one line", () => {
    const b = parseCurrent({ current: { temperature_2m: 18.6, wind_speed_10m: 11.9, wind_gusts_10m: 30.2 } }, { current: { us_aqi: 246 } });
    expect(b).toEqual({ tempC: 18.6, windKmh: 11.9, gustKmh: 30.2, aqi: 246 });
    expect(briefLine(b)).toBe("19 °C · wind 12 km/h, gusts 30 · AQI 246, very unhealthy");
  });

  it("leaves out what could not be read", () => {
    const b = parseCurrent(null, { current: { us_aqi: 40 } });
    expect(briefLine(b)).toBe("AQI 40, good");
    expect(briefLine(parseCurrent(null, null))).toBe("");
  });
});
