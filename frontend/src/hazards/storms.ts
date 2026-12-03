/**
 * Tropical cyclones (hurricanes, typhoons, cyclones) from GDACS, the UN and
 * European Commission's disaster alert system: every storm of the past 30
 * days, and for one storm its track, forecast path, uncertainty cone and wind
 * zones. GDACS takes these from the regional warning centres (JTWC, NOAA and
 * others); they are not official warnings.
 */
const LIST = "https://www.gdacs.org/gdacsapi/api/events/geteventlist/SEARCH";
const GDACS_SITE = "https://www.gdacs.org/";
export const STORM_WINDOW_DAYS = 30;

export interface Storm {
  id: string;
  name: string;
  level: "Green" | "Orange" | "Red";
  /** True while GDACS still lists the storm as ongoing. */
  current: boolean;
  from: string;
  to: string;
  /** Strongest sustained wind GDACS reports for the storm, km/h. */
  maxWindKmh: number | null;
  category: string;
  lon: number;
  lat: number;
  countries: string[];
  source: string;
  reportUrl: string;
  geometryUrl: string;
}

export function stormsUrl(now = new Date()): string {
  const from = new Date(now.getTime() - STORM_WINDOW_DAYS * 86_400_000).toISOString().slice(0, 10);
  return `${LIST}?eventlist=TC&alertlevel=green;orange;red&fromDate=${from}&toDate=${now.toISOString().slice(0, 10)}`;
}

const onGdacs = (u: unknown) => (typeof u === "string" && u.startsWith(GDACS_SITE) ? u : "");

/** Storms from the GDACS list, ongoing first, then the most recent; malformed entries are dropped. */
export function parseStorms(body: unknown): Storm[] {
  const features = (body as { features?: { geometry?: { coordinates?: unknown }; properties?: Record<string, unknown> }[] } | null)?.features;
  if (!Array.isArray(features)) return [];
  const out: Storm[] = [];
  for (const f of features) {
    const p = f.properties ?? {};
    const [lon, lat] = (Array.isArray(f.geometry?.coordinates) ? f.geometry!.coordinates : []) as number[];
    const level = String(p.alertlevel);
    const geometryUrl = onGdacs((p.url as { geometry?: string } | undefined)?.geometry);
    if (p.eventtype !== "TC" || typeof lon !== "number" || typeof lat !== "number" || !["Green", "Orange", "Red"].includes(level) || !geometryUrl) continue;
    const sev = p.severitydata as { severity?: number; severitytext?: string } | undefined;
    const countries = Array.isArray(p.affectedcountries) ? (p.affectedcountries as { countryname?: string }[]).map((c) => String(c.countryname ?? "")).filter(Boolean) : [];
    out.push({
      id: `${p.eventid}-${p.episodeid}`,
      name: String(p.eventname ?? p.name ?? "Tropical cyclone").replace(/-\d+$/, "").replace(/^(\d+)/, "Storm $1"),
      level: level as Storm["level"],
      current: String(p.iscurrent) === "true",
      from: String(p.fromdate ?? "").slice(0, 10),
      to: String(p.todate ?? "").slice(0, 10),
      maxWindKmh: typeof sev?.severity === "number" ? Math.round(sev.severity) : null,
      category: String(sev?.severitytext ?? "").replace(/\s*\(.*\)$/, ""),
      lon, lat, countries,
      source: String(p.source ?? ""),
      reportUrl: onGdacs((p.url as { report?: string } | undefined)?.report) || GDACS_SITE,
      geometryUrl,
    });
  }
  return out.sort((a, b) => Number(b.current) - Number(a.current) || b.to.localeCompare(a.to));
}

export async function fetchStorms(): Promise<Storm[]> {
  const response = await fetch(stormsUrl());
  if (!response.ok) throw new Error("GDACS did not respond.");
  return parseStorms(await response.json());
}

type Ring = [number, number][];
export interface StormTrack {
  /** Stretches of the path, each with the storm's strength on it: TD, TS, HU (hurricane or typhoon) and so on. */
  segments: { from: [number, number]; to: [number, number]; strength: string; forecast: boolean }[];
  /** Where the centre may go, as the warning centre's uncertainty cone. */
  cone: Ring | null;
  /** Areas the storm's winds reach, latest advisory: 60, 90 and 120 km/h. */
  zones: { kmh: number; rings: Ring[] }[];
  /** Advisory positions with their times, in order. */
  fixes: { lon: number; lat: number; time: string }[];
}

const centre = (ring: Ring): [number, number] => [ring.reduce((a, p) => a + p[0], 0) / ring.length, ring.reduce((a, p) => a + p[1], 0) / ring.length];

/** The storm's GeoJSON from GDACS as a track, cone and wind zones; anything malformed is left out. */
export function parseStormTrack(body: unknown): StormTrack {
  const features = (body as { features?: { geometry?: { type?: string; coordinates?: unknown }; properties?: Record<string, unknown> }[] } | null)?.features ?? [];
  const track: StormTrack = { segments: [], cone: null, zones: [], fixes: [] };
  const ok = (p: unknown): p is [number, number] => Array.isArray(p) && typeof p[0] === "number" && typeof p[1] === "number";
  for (const f of features) {
    const cls = String(f.properties?.Class ?? ""), g = f.geometry, label = String(f.properties?.polygonlabel ?? "");
    if (!g || !Array.isArray(g.coordinates)) continue;
    if (g.type === "LineString" && cls.startsWith("Line_")) {
      const [a, b] = g.coordinates as unknown[];
      if (ok(a) && ok(b)) track.segments.push({ from: a, to: b, strength: label, forecast: f.properties?.forecast === true });
    } else if (g.type === "Polygon") {
      const ring = ((g.coordinates as unknown[])[0] as unknown[] | undefined)?.filter(ok) as Ring | undefined;
      if (!ring || ring.length < 3) continue;
      if (cls === "Poly_Cones") track.cone = ring;
      else if (cls.startsWith("Point_Polygon_Point")) track.fixes.push({ lon: centre(ring)[0], lat: centre(ring)[1], time: label });
      else if (/^Poly_(Green|Orange|Red)$/.test(cls) && /km\/h/.test(label)) {
        const kmh = Number.parseInt(label, 10);
        const zone = track.zones.find((z) => z.kmh === kmh);
        if (zone) zone.rings.push(ring); else if (kmh > 0) track.zones.push({ kmh, rings: [ring] });
      }
    }
  }
  track.zones.sort((a, b) => a.kmh - b.kmh);
  return track;
}

/** Tracks are large and slow to make, so each is fetched once a page. */
const tracks = new Map<string, Promise<StormTrack>>();
export function fetchStormTrack(storm: Storm): Promise<StormTrack> {
  let pending = tracks.get(storm.id);
  if (!pending) {
    pending = fetch(storm.geometryUrl).then((r) => { if (!r.ok) throw new Error("GDACS did not send the track."); return r.json(); }).then(parseStormTrack);
    pending.catch(() => tracks.delete(storm.id));
    tracks.set(storm.id, pending);
  }
  return pending;
}

/** Plain names for the strength codes the warning centres use. */
export const STRENGTH: Record<string, string> = {
  LO: "low", DB: "disturbance", TD: "tropical depression", TS: "tropical storm", HU: "hurricane or typhoon", TY: "typhoon", ST: "super typhoon", EX: "extratropical",
};
/** Track colours by strength, weakest to strongest. */
export const STRENGTH_COLOUR: Record<string, string> = { LO: "#7aa6c2", DB: "#7aa6c2", TD: "#5ab4f0", TS: "#4fd1a0", HU: "#ff8a4c", TY: "#ff8a4c", ST: "#ff4b5c", EX: "#9aa8b6" };
