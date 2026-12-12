import { describe, expect, it } from "vitest";

import { hereLink, parseHere } from "./logic";
import { TOPICS, topicForPath } from "./topics";

describe("place card links", () => {
  it("opens the card's own page at the point, and reads back", () => {
    const url = hereLink("https://moosarazauaf.github.io/earthsift/", "river", 27.68, 68.85);
    expect(url).toBe("https://moosarazauaf.github.io/earthsift/river-flow-forecast/?here=27.6800,68.8500&card=river");
    const u = new URL(url);
    expect(parseHere(u.search)).toEqual({ lat: 27.68, lon: 68.85, card: "river" });
    expect(topicForPath(u.pathname)?.preset).toEqual({ riversOn: true });
  });

  it("every card's page exists", () => {
    for (const card of ["river", "fog", "feels", "air", "wind", "forest"] as const) {
      const path = new URL(hereLink("https://x.test/earthsift/", card, 0, 0)).pathname;
      expect(TOPICS.some((t) => path === `/earthsift/${t.slug}/`), card).toBe(true);
    }
  });

  it("ignores damaged links and unknown cards", () => {
    expect(parseHere("?here=91,10&card=fog")).toBeNull();
    expect(parseHere("?here=abc&card=fog")).toBeNull();
    expect(parseHere("")).toBeNull();
    expect(parseHere("?here=10,20&card=<script>")).toEqual({ lat: 10, lon: 20, card: null });
  });
});
