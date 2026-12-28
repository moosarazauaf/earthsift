"""
Writes src/area/pakistan-forests.json: Pakistan's districts ranked by tree
biomass in 2024 (ESA CCI Biomass v7, 1 km summary), for the district card.

A district is ranked only where the maps are steady, by the same rules as
src/area/biomass.ts: a mean of 5 t/ha or more over all years, no hole in the
2005 map, and no rise of over 30% in one year. That drops irrigated and desert
districts, whose crops and sand are read as wood.

    python scripts/make-forest-rank.py      (needs rasterio; about 30 seconds)
"""
import json
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import rasterio
from rasterio.features import geometry_mask
from rasterio.windows import Window

ROOT = Path(__file__).resolve().parents[1]
URL = "/vsicurl/https://dap.ceda.ac.uk/neodc/esacci/biomass/data/agb/maps/v7.0/geotiff/aggregated/ESACCI-BIOMASS-L4-{}-MERGED-1000m-fv7.0.tif"
YEARS = [*range(2005, 2013), *range(2015, 2025)]
WINDOW = Window(24087, 5309, 1452, 1322)  # Pakistan


def read(kind):
    with rasterio.open(URL.format(kind)) as src:  # all bands in one pass: they share tiles
        assert src.count == len(YEARS)
        return src.read(window=WINDOW), src.window_transform(WINDOW)


with ThreadPoolExecutor(2) as pool:
    (agb, transform), (sd, _) = pool.map(read, ["AGB", "AGB_SD"])

districts = json.loads((ROOT / "public/data/districts/PAK.json").read_text(encoding="utf-8"))["features"]
rows = []
for f in districts:
    inside = geometry_mask([f["geometry"]], agb.shape[1:], transform, invert=True)
    a = agb[:, inside].astype(float)
    wooded = (a[1] > 0) & (a[2] > 0)
    if (a[0][wooded] == 0).sum() > wooded.sum() / 2:
        continue
    mean = a.mean(1)
    jumps = any(YEARS[i] - YEARS[i - 1] == 1 and mean[i] - mean[i - 1] > 1 and mean[i] > mean[i - 1] * 1.3 for i in range(1, len(YEARS)))
    if mean.mean() >= 5 and not jumps:
        rows.append({"code": f["properties"]["code"], "name": f["properties"]["name"], "mean": round(mean[-1], 1), "sd": round(sd[-1][inside].mean(), 1)})
rows.sort(key=lambda r: -r["mean"])
out = ROOT / "src/area/pakistan-forests.json"
out.write_text("[\n" + ",\n".join("  " + json.dumps(r, ensure_ascii=False) for r in rows) + "\n]\n", encoding="utf-8", newline="\n")
print(len(rows), "of", len(districts), "districts ranked")
