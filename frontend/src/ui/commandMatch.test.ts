import { describe, expect, it } from "vitest";

import { type Command, matchCommands, score } from "./commandMatch";

const cmd = (id: string, group: Command["group"], label: string, words?: string): Command => ({ id, group, label, words, run: () => {} });

describe("command palette matching", () => {
  const all = [
    cmd("air", "Layers", "Air quality at major cities", "smog aqi pm2.5"),
    cmd("wind", "Layers", "Surface wind now", "wind map"),
    cmd("floods", "Analyses", "Floods: where did flood water spread?"),
    cmd("storms", "Live", "Storm tracker", "hurricane typhoon cyclone"),
    cmd("ask", "Ask", "Ask Sentri"),
  ];

  it("needs every word, and finds commands by the words people use", () => {
    expect(matchCommands(all, "smog").map((c) => c.id)).toEqual(["air"]);
    expect(matchCommands(all, "hurricane").map((c) => c.id)).toEqual(["storms"]);
    expect(matchCommands(all, "wind zzz")).toEqual([]);
  });

  it("ranks a label that starts with the query first, and keeps groups in order", () => {
    expect(score("flo", "Floods: where") > score("flo", "Overflow")).toBe(true);
    expect(matchCommands(all, "").map((c) => c.group)).toEqual(["Live", "Layers", "Layers", "Analyses", "Ask"]);
  });
});
