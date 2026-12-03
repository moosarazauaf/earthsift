import { describe, expect, it } from "vitest";

import { parseStormTrack, parseStorms, stormsUrl } from "./storms";

const storm = (over: Record<string, unknown> = {}) => ({
  geometry: { type: "Point", coordinates: [-168.8, -11.8] },
  properties: {
    eventtype: "TC", eventid: 1001350, episodeid: 23, eventname: "XAVIER-26", alertlevel: "Green", iscurrent: "false",
    fromdate: "2026-11-15T06:00:00", todate: "2026-11-23T00:00:00", source: "JTWC",
    severitydata: { severity: 240.74, severitytext: "Tropical Depression (maximum wind speed of 241 km/h)" },
    affectedcountries: [{ countryname: "Cook Is." }],
    url: { geometry: "https://www.gdacs.org/gdacsapi/api/polygons/getgeometry?eventtype=TC&eventid=1001350&episodeid=23", report: "https://www.gdacs.org/report.aspx?eventid=1001350" },
    ...over,
  },
});

describe("storm list", () => {
  it("reads a storm and puts ongoing ones first", () => {
    const [a, b] = parseStorms({ features: [storm(), storm({ eventid: 7, eventname: "AKVAN-26", iscurrent: "true", todate: "2026-11-19" })] });
    expect(a).toMatchObject({ name: "AKVAN", current: true });
    expect(b).toMatchObject({ name: "XAVIER", maxWindKmh: 241, category: "Tropical Depression", countries: ["Cook Is."], level: "Green" });
  });

  it("drops other events, missing tracks and links that leave GDACS", () => {
    expect(parseStorms({ features: [storm({ eventtype: "EQ" }), storm({ url: { geometry: "https://evil.example/x" } })] })).toEqual([]);
    expect(parseStorms({ features: [storm({ url: { geometry: "https://www.gdacs.org/g", report: "javascript:alert(1)" } })] })[0]!.reportUrl).toBe("https://www.gdacs.org/");
    expect(parseStorms(null)).toEqual([]);
    expect(stormsUrl(new Date("2026-12-03T00:00:00Z"))).toContain("eventlist=TC&alertlevel=green;orange;red&fromDate=2026-11-03&toDate=2026-12-03");
  });
});

describe("storm track", () => {
  const ring = (x: number, y: number) => [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1], [x, y]];
  const track = parseStormTrack({ features: [
    { geometry: { type: "LineString", coordinates: [[1, 1], [2, 2]] }, properties: { Class: "Line_Line_0", polygonlabel: "TS", forecast: false } },
    { geometry: { type: "LineString", coordinates: [[2, 2], [3, 3]] }, properties: { Class: "Line_Line_1", polygonlabel: "HU", forecast: true } },
    { geometry: { type: "Polygon", coordinates: [ring(0, 0)] }, properties: { Class: "Poly_Cones", polygonlabel: "Uncertainty Cones" } },
    { geometry: { type: "Polygon", coordinates: [ring(5, 5)] }, properties: { Class: "Poly_Red", polygonlabel: "120 km/h" } },
    { geometry: { type: "Polygon", coordinates: [ring(6, 6)] }, properties: { Class: "Poly_Green", polygonlabel: "60 km/h" } },
    { geometry: { type: "Polygon", coordinates: [ring(7, 7)] }, properties: { Class: "Poly_Green", polygonlabel: "23/11 00:00" } },
    { geometry: { type: "Polygon", coordinates: [ring(8, 8)] }, properties: { Class: "Point_Polygon_Point_0", polygonlabel: "15/11 06:00 UTC" } },
    { geometry: { type: "LineString", coordinates: [[1, 1]] }, properties: { Class: "Line_Line_2", polygonlabel: "TD" } },
  ] });

  it("keeps the path with its strength and whether it is forecast", () => {
    expect(track.segments).toEqual([{ from: [1, 1], to: [2, 2], strength: "TS", forecast: false }, { from: [2, 2], to: [3, 3], strength: "HU", forecast: true }]);
  });

  it("keeps the cone, the wind zones weakest first, and the timed positions, and skips dated forecast areas", () => {
    expect(track.cone).toHaveLength(5);
    expect(track.zones.map((z) => z.kmh)).toEqual([60, 120]);
    expect(track.fixes).toEqual([{ lon: 8.4, lat: 8.4, time: "15/11 06:00 UTC" }]);
  });
});
