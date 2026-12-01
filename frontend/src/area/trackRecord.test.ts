import { describe, expect, it } from "vitest";

import draw1 from "../../../docs/validation/accuracy.json?raw";
import draw2 from "../../../docs/validation/holdout.json?raw";
import { type Level, TRACK_RECORD, levelWord, trackRecord } from "./risk";

interface Row { place?: string; flooded?: number; flood?: Level; torrent?: Level }
const rows = ([...JSON.parse(draw1), ...JSON.parse(draw2)] as Row[]).filter((r) => /Pakistan/.test(r.place ?? "") && typeof r.flooded === "number" && r.flood);

describe("the record shown beside each rating", () => {
  it("matches the saved test results", () => {
    expect(rows.length).toBe(94);
    for (const hazard of ["flood", "torrent"] as const) for (const [level, shown] of Object.entries(TRACK_RECORD[hazard])) {
      const rated = rows.filter((r) => r[hazard] === level);
      expect([rated.filter((r) => r.flooded! >= 5).length, rated.length], `${hazard} ${level}`).toEqual(shown);
    }
  });

  it("asks for a check where the middle rating is weak, and says what a rating does not show", () => {
    expect(levelWord({ hazard: "flood", level: "medium" }, true)).toBe("Worth checking");
    expect(levelWord({ hazard: "landslide", level: "medium" })).toBe("Some");
    expect(trackRecord({ hazard: "flood", level: "high" })).toBe("Tested on Pakistan's 2022 floods: 18 of 18 areas rated \"High\" flooded.");
    expect(trackRecord({ hazard: "torrent", level: "low" })).toContain("Not a sign of safety");
    expect(trackRecord({ hazard: "landslide", level: "low" })).toContain("Not yet tested");
    expect(trackRecord({ hazard: "week", level: "low" })).toBeNull();
  });
});
