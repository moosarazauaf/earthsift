import { afterEach, describe, expect, it, vi } from "vitest";

import { busyWait, getJson, setBusyListener } from "./weather";

describe("when the weather service asks us to wait", () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

  it("waits until just past the next minute, or as long as the server says, never more than 65 s", () => {
    expect(busyWait(null, Date.parse("2026-12-05T10:00:50Z"))).toBe(12);
    expect(busyWait("30")).toBe(30);
    expect(busyWait("600")).toBe(65);
  });

  it("says it is waiting, then tries once more", async () => {
    vi.useFakeTimers();
    const fetch = vi.fn()
      .mockResolvedValueOnce(new Response("", { status: 429, headers: { "Retry-After": "5" } }))
      .mockResolvedValueOnce(new Response('{"ok":1}', { status: 200 }));
    vi.stubGlobal("fetch", fetch);
    const told: number[] = [];
    setBusyListener((s) => told.push(s));
    const result = getJson("https://api.open-meteo.com/test-busy");
    await vi.advanceTimersByTimeAsync(5000);
    await expect(result).resolves.toEqual({ ok: 1 });
    expect(told).toEqual([5]);
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});
