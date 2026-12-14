/** Forest watch: where tree cover is being lost fastest, by country and by Pakistani district. */
import { useStore } from "../app/store";
import { getGlobe } from "../globe/GlobeViewer";
import { type Ranked, change, haShort, rank } from "../area/forestWatch";

/** Fly to a ranked place and say what the table says about it. */
export function openWatch(r: Ranked, tab: "world" | "pakistan", first: number, last: number) {
  const set = useStore.getState().set;
  void getGlobe()?.flyTo(r.lon, r.lat, tab === "world" ? 2_500_000 : 200_000, 2);
  set({ notice: `${r.name}${r.where ? `, ${r.where}` : ""}: ${haShort(r.recent)} of tree cover lost in ${last - 4}–${last} (${change(r)} on the five years before${r.fireShare !== null ? `; ${Math.round(r.fireShare * 100)}% of it mainly by fire` : ""}), ${haShort(r.total)} since ${first}; worst year ${r.worstYear}.` });
}

export function ForestWatchList() {
  const data = useStore((s) => s.forestWatch);
  const tab = useStore((s) => s.forestWatchTab);
  const set = useStore((s) => s.set);
  if (!data) return <p className="muted" role="status">Loading the forest watch table…</p>;
  const setData = tab === "world" ? data.countries : data.pakistan;
  const rows = rank(setData);
  const { first, last } = setData;
  const row = (r: Ranked) => (
    <li key={`${r.name}${r.where}`}>
      <button className="link" onClick={() => openWatch(r, tab, first, last)}>
        {r.name}{r.where && tab === "pakistan" ? ` (${r.where})` : ""}: {haShort(r.recent)} <span title="Last five years against the five before">{change(r)}</span>{r.fireShare !== null && <> · {Math.round(r.fireShare * 100)}% fire</>}
      </button>
    </li>
  );
  return (
    <div className="muted forest-watch">
      <div className="seg" role="group" aria-label="Forest watch table">
        <button className={tab === "world" ? "on" : ""} aria-pressed={tab === "world"} onClick={() => set({ forestWatchTab: "world" })}>Countries</button>
        <button className={tab === "pakistan" ? "on" : ""} aria-pressed={tab === "pakistan"} onClick={() => set({ forestWatchTab: "pakistan" })}>Pakistan districts</button>
      </div>
      <p><strong>Most tree cover lost in {last - 4}–{last}</strong>, with the change on the five years before:</p>
      <ol className="facts-list">{rows.slice(0, 10).map(row)}</ol>
      <details className="air-ranking">
        <summary>All {rows.length} {tab === "world" ? "countries" : "districts with loss"}</summary>
        <ol>{rows.map(row)}</ol>
      </details>
      <p>
        {tab === "world"
          ? <>Global Forest Watch&apos;s own country totals {first}–{last} (canopy of 30% or more in 2000), via Our World in Data, CC BY 4.0; the fire share is loss whose main driver was wildfire (Sims et al. 2025). {data.countries.world && <>World loss in {last}: {haShort(data.countries.world[data.countries.world.length - 1]!)}.</>} Dots on the globe grow with the loss.</>
          : <>Counted by Earthsift from the same 30 m data as the map, {first}–{last}, in FAO GAUL districts; these counts run at least 8% above Global Forest Watch's own national figure, so compare districts with each other rather than with other sources. GAUL has no districts for Gilgit-Baltistan or Azad Kashmir, so their forests are not in this list.</>}
      </p>
    </div>
  );
}
