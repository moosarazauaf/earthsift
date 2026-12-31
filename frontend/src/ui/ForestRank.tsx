/** Pakistan's districts by tree biomass, only those where the maps are steady (built by scripts/make-forest-rank.py). */
import { districtByCode } from "../area/districts";
import ranked from "../area/pakistan-forests.json";
import { useStore } from "../app/store";

/** Open a ranked district; the map outlines it and moves there. The boundary file is already loaded, as this card came from it. */
const open = (code: number) => void districtByCode("PAK", code).then((district) => { if (district) useStore.getState().set({ district }); }, () => undefined);

export function ForestRank({ code, name }: { code: number; name: string }) {
  const place = ranked.findIndex((d) => d.code === code) + 1;
  return (
    <details className="forest-rank">
      <summary>{place ? `${name}: number ${place} of ${ranked.length} forest districts in Pakistan by wood` : "Pakistan's forest districts by wood"}</summary>
      <ol aria-label="Tonnes of wood a hectare in 2024">
        {ranked.map((d) => (
          <li key={d.code} aria-current={d.code === code || undefined}><button className="link" onClick={() => open(d.code)}>{d.name}</button> <span className="mono">{Math.round(d.mean)} ± {Math.round(d.sd)}</span></li>
        ))}
      </ol>
      <p className="muted">Press a district to open it. Tonnes of wood a hectare across the whole district in 2024, from ESA's biomass maps. Neighbours in the list often differ by less than the uncertainty.{!place && ` ${name} is not ranked: it has little wood, or the maps are not steady enough there.`} Azad Kashmir and Gilgit-Baltistan are missing, as the boundary file does not divide them.</p>
    </details>
  );
}
