/**
 * Tree cover loss 2001 to 2025 (Hansen et al. 2013, Science, updated yearly by
 * the University of Maryland; served by Global Forest Watch). Each 30 m pixel
 * that was tree cover in 2000 (at least 30% canopy) and later lost it, by year.
 *
 * The tiles are data, not pictures: blue holds the year of loss (1 = 2001) and
 * red the share of lost pixels (255 when every pixel under it was lost, lower
 * when zoomed out). Earthsift colours them itself: older loss pale yellow,
 * recent loss deep red.
 */
export const LOSS_TILES = "https://tiles.globalforestwatch.org/umd_tree_cover_loss/v1.13/dynamic";
export const LOSS_FIRST = 2001;
export const LOSS_LAST = 2025;

export const LOSS_PERIODS = [
  { id: "all", label: "2001 to 2025", from: 2001 },
  { id: "10", label: "Last 10 years (2016 to 2025)", from: 2016 },
  { id: "5", label: "Last 5 years (2021 to 2025)", from: 2021 },
  { id: "1", label: "2025 only", from: 2025 },
] as const;
export type LossPeriod = (typeof LOSS_PERIODS)[number]["id"];

/** Pale yellow (2001) through orange to deep red (2025). */
const STOPS: [number, [number, number, number]][] = [[0, [255, 230, 140]], [0.45, [255, 150, 40]], [0.75, [235, 60, 40]], [1, [170, 0, 60]]];
export function lossColour(year: number): [number, number, number] {
  const t = Math.min(1, Math.max(0, (year - LOSS_FIRST) / (LOSS_LAST - LOSS_FIRST)));
  const i = STOPS.findIndex(([s]) => s >= t);
  if (i <= 0) return STOPS[0]![1];
  const [s0, c0] = STOPS[i - 1]!, [s1, c1] = STOPS[i]!;
  const f = (t - s0) / (s1 - s0);
  return c0.map((v, k) => Math.round(v + (c1[k]! - v) * f)) as [number, number, number];
}
export const LOSS_GRADIENT = `linear-gradient(90deg, ${STOPS.map(([s, c]) => `rgb(${c.join(",")}) ${s * 100}%`).join(", ")})`;

/** Recolour one tile's pixels in place: the year sets the colour, the share of loss the opacity. */
export function recolourLoss(px: Uint8ClampedArray, from: number = LOSS_FIRST): void {
  for (let i = 0; i < px.length; i += 4) {
    const year = LOSS_FIRST - 1 + px[i + 2]!;
    // Year 0 means the year was lost to averaging when zoomed out: show it in the middle of the period.
    const shown = px[i + 2] === 0 ? Math.round((from + LOSS_LAST) / 2) : year;
    if (px[i + 3] === 0 || shown < from) { px[i + 3] = 0; continue; }
    const [r, g, b] = lossColour(shown);
    // Square root, so thinly scattered loss stays visible from far out.
    px[i + 3] = Math.round(70 + 185 * Math.sqrt(px[i]! / 255));
    px[i] = r; px[i + 1] = g; px[i + 2] = b;
  }
}

export const lossTileUrl = (from: number) => `${LOSS_TILES}/{z}/{x}/{y}.png?start_year=${from}&end_year=${LOSS_LAST}&tree_cover_density_threshold=30`;
