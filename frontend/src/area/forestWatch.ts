/**
 * Forest watch: tree cover loss by country (Global Forest Watch's own totals,
 * 2001-2024, via Our World in Data) and by Pakistani district (counted by
 * Earthsift from the same tiles as the map layer, 2001-2025). Built by
 * scripts/make-forest-watch.py into public/data/forest-watch.json.
 */
export interface WatchRow { name: string; admin1?: string; iso3?: string; at: [number, number]; ha: number[]; fire?: number[] }
interface WatchSet { first: number; last: number; rows: WatchRow[]; source: string; world?: number[] }
export interface ForestWatchData { made: string; countries: WatchSet; pakistan: WatchSet }

export interface Ranked {
  name: string;
  where: string;
  lon: number;
  lat: number;
  /** Hectares lost in the last five years of the record, and in the five before. */
  recent: number;
  before: number;
  total: number;
  worstYear: number;
  /** Share of the last five years' loss from fire, 0 to 1; null where the table has no fire figures. */
  fireShare: number | null;
}

export async function fetchForestWatch(): Promise<ForestWatchData> {
  const res = await fetch(`${import.meta.env.BASE_URL}data/forest-watch.json`);
  if (!res.ok) throw new Error("Forest watch data could not be loaded.");
  return res.json() as Promise<ForestWatchData>;
}

/** Rows ranked by loss in the last five years of the record, largest first; places with no loss left out. */
export function rank(set: WatchSet): Ranked[] {
  const n = set.last - set.first + 1;
  const sum = (ha: number[], from: number, to: number) => ha.slice(from, to).reduce((a, b) => a + b, 0);
  return set.rows
    .map((r) => {
      const worst = r.ha.reduce((best, v, i) => (v > r.ha[best]! ? i : best), 0);
      return {
        name: r.name,
        where: r.admin1 ?? "",
        lon: r.at[0],
        lat: r.at[1],
        recent: sum(r.ha, n - 5, n),
        before: sum(r.ha, n - 10, n - 5),
        total: sum(r.ha, 0, n),
        worstYear: set.first + worst,
        fireShare: r.fire && sum(r.ha, n - 5, n) >= 1 ? Math.min(1, sum(r.fire, n - 5, n) / sum(r.ha, n - 5, n)) : null,
      };
    })
    .filter((r) => r.total >= 1)
    .sort((a, b) => b.recent - a.recent || b.total - a.total);
}

/** "↑ 2.1×", "↓ 40%" or "≈": the last five years against the five before. */
export function change(r: Pick<Ranked, "recent" | "before">): string {
  if (r.before < 1) return r.recent < 1 ? "≈" : "new";
  const ratio = r.recent / r.before;
  if (ratio >= 1.25) return `↑ ${ratio.toFixed(1)}×`;
  if (ratio <= 0.8) return `↓ ${Math.round((1 - ratio) * 100)}%`;
  return "≈";
}

export const haShort = (v: number) =>
  v >= 1e6 ? `${(v / 1e6).toFixed(1)} Mha` : v >= 1e4 ? `${Math.round(v / 1e3)} kha` : v >= 1e3 ? `${(v / 1e3).toFixed(1)} kha` : `${Math.round(v)} ha`;
