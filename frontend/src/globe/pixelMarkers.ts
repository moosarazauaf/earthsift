/**
 * Map markers in an open-world game style: a white glyph on dark glass with a
 * neon rim that runs from the hazard's colour to magenta. The outline gives the
 * family (ground, fire, water, air) and the glyph the hazard, at every zoom;
 * official alerts are diamonds. Sizes and proportions follow the golden ratio.
 */
import { HAZARD_INFO } from "../news/hazards";
import type { Hazard } from "../news/types";
import { GLYPHS } from "../ui/HazardIcon";

export const PHI = (1 + Math.sqrt(5)) / 2;
/** On-screen sizes: ICON_MAX is a hard cap and ICON_FLOOR the least at which a glyph can be read. */
export const ICON_FLOOR = 18, ICON_MIN = 21, ICON_MAX = 34;
/** Camera height at which icons reach full size; a tenfold step away shrinks them by PHI. */
const FULL_SIZE_HEIGHT_M = 200_000;

/** The icon size for a camera height: 34 px from 200 km in, 21 px from 2,000 km out. */
export function iconBasePx(heightM: number): number {
  const px = ICON_MAX * PHI ** -Math.log10(Math.max(heightM, 1) / FULL_SIZE_HEIGHT_M);
  return Math.min(ICON_MAX, Math.max(ICON_MIN, px));
}

/** Importance from -1 (minor) to 1 (major) as a size factor between PHI^-0.5 and PHI^0.5. */
export const iconWeight = (importance: number) => PHI ** (Math.max(-1, Math.min(1, importance)) / 2);
export const iconPx = (base: number, weight: number) => Math.min(ICON_MAX, Math.max(ICON_FLOOR, base * weight));
/** The drawing used at a size: about twice as wide, so it stays sharp without shimmering. */
export const iconRes = (px: number) => (px <= 22 ? 42 : px <= 26 ? 48 : 68);

/** Bolder, simpler drawings of the glyphs whose detail would blur when small. */
const SMALL: Partial<Record<Hazard, { fill?: string; line?: string }>> = {
  flood: { fill: "M12 1c3.6 4.6 5.8 7.2 5.8 10.2a5.8 5.8 0 0 1-11.6 0C6.2 8.2 8.4 5.6 12 1Z", line: "M2 21c3.3-2.6 6.7-2.6 10 0s6.7 2.6 10 0" },
  earthquake: { line: "M1 12h5l3-9 5 18 3-9h6" },
  volcano: { fill: "M8.5 10h7L23 22H1L8.5 10Z", line: "M12 6V2" },
  tornado: { line: "M2 4h20M6 11h12M10 18h5" },
  rain: { fill: "M6.5 14a5 5 0 0 1-.5-9.9A7 7 0 0 1 19 6a4.2 4.2 0 0 1-.5 8h-12Z", line: "M8 18l-1.5 4M16 18l-1.5 4" },
  heat: { fill: "M7 18a5 5 0 1 0 10 0 5 5 0 1 0-10 0Z", line: "M12 3v13" },
  drought: { fill: "M6 8a6 6 0 1 0 12 0A6 6 0 1 0 6 8Z", line: "M1 20h7l3-3 3 5 2-2h7" },
  winter: { line: "M12 1v22M2.5 6.5l19 11M21.5 6.5l-19 11" },
  dust: { line: "M1 7h13a3.5 3.5 0 1 0-3.5-3.5M1 14h17a3.5 3.5 0 1 1-3.5 3.5" },
};

type Family = "ground" | "fire" | "water" | "air" | "alert";
const FAMILY: Record<Hazard, Exclude<Family, "alert">> = {
  earthquake: "ground", landslide: "ground", wildfire: "fire", volcano: "fire", heat: "fire", drought: "fire",
  flood: "water", rain: "water", tsunami: "water", storm: "air", tornado: "air", winter: "air", dust: "air",
};
/** Corners of each outline on a unit circle; the ground family is a plain disc. */
const CORNERS: Record<Exclude<Family, "ground">, [number, number][]> = {
  fire: [[0, -1.12], [1, -0.3], [0.8, 0.92], [-0.8, 0.92], [-1, -0.3]],
  water: [[-0.88, -0.88], [0.88, -0.88], [0.88, 0.88], [-0.88, 0.88]],
  air: [[-0.5, -0.95], [0.5, -0.95], [1.05, 0], [0.5, 0.95], [-0.5, 0.95], [-1.05, 0]],
  alert: [[0, -1.14], [1.14, 0], [0, 1.14], [-1.14, 0]],
};

const NEON = "#ff2d95";
const cache = new Map<string, HTMLCanvasElement>();

/** A marker drawn `res` pixels wide. `border` overrides the hazard colour; `flag` makes it an alert diamond with a corner pip. */
export function badge(hazard: Hazard, border?: string, flag?: string, res = 68): HTMLCanvasElement {
  const key = `${hazard}|${border ?? ""}|${flag ?? ""}|${res}`;
  const cached = cache.get(key);
  if (cached) return cached;
  const canvas = Object.assign(document.createElement("canvas"), { width: res, height: res });
  const ctx = canvas.getContext("2d")!;
  const small = res < 50, family: Family = flag ? "alert" : FAMILY[hazard];
  const c = res / 2, R = res * (small ? 0.42 : 0.4), rim = R / PHI ** (small ? 3 : 4);
  const colour = border ?? HAZARD_INFO[hazard].colour;
  const outline = (r: number) => {
    ctx.beginPath();
    if (family === "ground") { ctx.arc(c, c, r, 0, Math.PI * 2); return; }
    const pts = CORNERS[family].map(([x, y]) => [c + x * r, c + y * r] as const);
    const mid = (i: number) => [(pts[i]![0] + pts[(i + 1) % pts.length]![0]) / 2, (pts[i]![1] + pts[(i + 1) % pts.length]![1]) / 2] as const;
    ctx.moveTo(...mid(pts.length - 1));
    pts.forEach((p, i) => { const m = mid(i); ctx.arcTo(p[0], p[1], m[0], m[1], r * 0.24); ctx.lineTo(...m); });
    ctx.closePath();
  };
  const neon = ctx.createLinearGradient(c - R, c - R, c + R, c + R);
  neon.addColorStop(0, colour);
  neon.addColorStop(1 / PHI, colour);
  neon.addColorStop(1, border === "#ffffff" ? "#ffffff" : NEON);
  // Small markers get a dark edge instead of a glow, which would only blur them.
  ctx.save();
  if (small) { ctx.fillStyle = "#07040c"; outline(R + res * 0.055); ctx.fill(); } else { ctx.shadowColor = colour; ctx.shadowBlur = res * 0.09; }
  ctx.fillStyle = neon;
  outline(R); ctx.fill();
  ctx.restore();
  const glass = ctx.createRadialGradient(c, c - R / PHI, 0, c, c, R);
  glass.addColorStop(0, small ? "#241331" : "#3a2147");
  glass.addColorStop(1, "#0d0914");
  ctx.fillStyle = glass;
  outline(R - rim); ctx.fill();
  const glyph = (small && SMALL[hazard]) || GLYPHS[hazard];
  const size = R * (family === "alert" ? (small ? 1.08 : 1) : small ? 1.36 : 2 / PHI), unit = size / 24;
  ctx.save();
  ctx.translate(c - size / 2, c - size / 2 + (family === "fire" ? R * 0.06 : 0));
  ctx.scale(unit, unit);
  ctx.fillStyle = ctx.strokeStyle = "#ffffff";
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.lineWidth = small ? 3.4 : 2.5;
  if (glyph.fill) ctx.fill(new Path2D(glyph.fill));
  if (glyph.line) ctx.stroke(new Path2D(glyph.line));
  ctx.restore();
  if (flag && !small) {
    const r = R / PHI ** 2.5, x = c + R * 0.68, y = c - R * 0.68;
    ctx.fillStyle = "#0d0914"; ctx.beginPath(); ctx.arc(x, y, r * PHI ** 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = flag; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  cache.set(key, canvas);
  return canvas;
}

/** GDACS event types as the hazards whose icons they use. */
export const GDACS_HAZARD: Record<string, Hazard> = { FL: "flood", WF: "wildfire", TC: "storm", EQ: "earthquake", DR: "drought", VO: "volcano" };

/**
 * Pixel offsets that fan out markers drawn on top of each other: points (in
 * screen pixels) falling in the same `cell` form a ring, wider for bigger
 * groups, so each badge can be seen and clicked; lone markers stay put.
 */
export function spreadOffsets(points: ({ x: number; y: number } | null)[], cell = 24, radiusPx = 16): [number, number][] {
  // Grouped by distance, not a fixed grid, so two close markers on either side of a grid line still fan out.
  const groups: number[][] = [];
  points.forEach((p, i) => {
    if (!p) return;
    const near = groups.find((g) => g.some((j) => Math.hypot(points[j]!.x - p.x, points[j]!.y - p.y) < cell));
    if (near) near.push(i); else groups.push([i]);
  });
  const out: [number, number][] = points.map(() => [0, 0]);
  for (const members of groups) {
    // A dense swarm stays in place: a ring of dozens would hide where it really is.
    if (members.length < 2 || members.length > 8) continue;
    const r = Math.max(radiusPx, (members.length * 5 * radiusPx) / 16);
    members.forEach((i, k) => {
      const angle = (2 * Math.PI * k) / members.length - Math.PI / 2;
      out[i] = [Math.round(Math.cos(angle) * r), Math.round(Math.sin(angle) * r)];
    });
  }
  return out;
}
