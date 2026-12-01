import { describe, expect, it } from "vitest";

import { firstThatAnswers } from "./population";

describe("population sources", () => {
  const flaky = (bad: string[]) => async (url: string) => { if (bad.includes(url)) throw new Error(url); return url; };

  it("moves to the next source when one fails", async () => {
    expect(await firstThatAnswers(["a", "b"], flaky(["a"]))).toBe("b");
  });

  it("gives the last error when all fail, and stops trying once cancelled", async () => {
    await expect(firstThatAnswers(["a", "b"], flaky(["a", "b"]))).rejects.toThrow("b");
    await expect(firstThatAnswers(["a", "b"], flaky(["a"]), () => true)).rejects.toThrow("a");
  });
});
