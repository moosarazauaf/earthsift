import { describe, expect, it } from "vitest";

import { fogLevel, fogSpells, fogWarning, parseFogPoint, visibilityText } from "./fog";

const hours = (vis: number[], start = "2026-12-07T00") => vis.map((v, i) => ({ time: `${start.slice(0, 11)}${String(Number(start.slice(11)) + i).padStart(2, "0")}:00`, vis: v, humidity: 95 }));

describe("fog", () => {
  it("grades visibility on the IMD fog scale", () => {
    expect([30, 150, 400, 800, 1000, 24000].map(fogLevel)).toEqual(["very dense", "dense", "moderate", "shallow", "clear", "clear"]);
    expect(visibilityText(150)).toBe("150 m");
    expect(visibilityText(2640)).toBe("2.6 km");
  });

  it("finds each foggy spell from now on, with its worst hour", () => {
    const spells = fogSpells(hours([5000, 800, 120, 60, 900, 3000, 700, 4000]), "2026-12-07T01");
    expect(spells.map((s) => [s.start.slice(11, 13), s.end.slice(11, 13), s.worst.vis])).toEqual([["01", "04", 60], ["06", "06", 700]]);
  });

  it("warns a saved place of dense fog in the next two days only", () => {
    expect(fogWarning({ hours: hours([2000, 150, 2000]), now: "2026-12-07T00" })?.text).toMatch(/^Dense fog: visibility down to about 150 m, Mon 01:00 to 01:59/);
    expect(fogWarning({ hours: hours([2000, 600, 2000]), now: "2026-12-07T00" })).toBeNull();
    expect(fogWarning({ hours: hours([150], "2026-12-09T05"), now: "2026-12-07T00" })).toBeNull();
  });

  it("keeps hours with a visibility and the local hour from the offset", () => {
    const p = parseFogPoint({ utc_offset_seconds: 18000, hourly: { time: ["2026-12-07T05:00", "2026-12-07T06:00"], visibility: [null, 180], relative_humidity_2m: [99, 98] } }, Date.parse("2026-12-07T01:30:00Z"));
    expect(p.hours).toEqual([{ time: "2026-12-07T06:00", vis: 180, humidity: 98 }]);
    expect(p.now).toBe("2026-12-07T06");
  });
});
