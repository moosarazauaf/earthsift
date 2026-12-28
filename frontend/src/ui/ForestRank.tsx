/** Pakistan's districts by tree biomass, only those where the maps are steady (built by scripts/make-forest-rank.py). */
import ranked from "../area/pakistan-forests.json";

export function ForestRank({ code, name }: { code: number; name: string }) {
  const place = ranked.findIndex((d) => d.code === code) + 1;
  return (
    <details className="forest-rank" key={code}>
      <summary>{place ? `${name}: number ${place} of ${ranked.length} forest districts in Pakistan by wood` : "Pakistan's forest districts by wood"}</summary>
      <ol tabIndex={0} aria-label="Tonnes of wood a hectare in 2024">
        {ranked.map((d) => (
          <li key={d.code} aria-current={d.code === code || undefined}>{d.name} <span className="mono">{Math.round(d.mean)} ± {Math.round(d.sd)}</span></li>
        ))}
      </ol>
      <p className="muted">Tonnes of wood a hectare across the whole district in 2024, from ESA's biomass maps. Neighbours in the list often differ by less than the uncertainty.{!place && ` ${name} is not ranked: it has little wood, or the maps are not steady enough there.`} Azad Kashmir and Gilgit-Baltistan are missing, as the boundary file does not divide them.</p>
    </details>
  );
}
