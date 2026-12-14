"""
Forest watch data: tree cover loss by country and by Pakistani district.

Countries: Global Forest Watch's own yearly totals (2001-2024, canopy of 30% or
more in 2000), from the CSV Our World in Data republishes (CC BY 4.0).

Pakistani districts: counted here from the same Global Forest Watch tiles the
map layer shows (2001-2025): zoom 8 tiles find where any loss is, then only
those spots are read at zoom 12 (about 16 m pixels, finer than the 30 m data)
and each lost pixel is placed in its FAO GAUL district.

Writes public/data/forest-watch.json. Run from frontend/:
    python -I scripts/make-forest-watch.py [--countries-only]
"""
import csv
import io
import json
import math
import pathlib
import sys
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor

from PIL import Image

HERE = pathlib.Path(__file__).resolve().parent.parent
DISTRICTS = HERE / "public" / "data" / "districts"
OUT = HERE / "public" / "data" / "forest-watch.json"
OWID = "https://ourworldindata.org/grapher/tree-cover-loss.csv?v=1&csvType=full&useColumnShortNames=true"
# The part of each country's loss whose main driver was wildfire (Sims et al. 2025 drivers map, via OWID).
OWID_FIRE = "https://ourworldindata.org/grapher/tree-cover-loss-from-wildfires.csv?v=1&csvType=full&useColumnShortNames=true"
TILES = "https://tiles.globalforestwatch.org/umd_tree_cover_loss/v1.13/dynamic/{z}/{x}/{y}.png?start_year=2001&end_year=2025&tree_cover_density_threshold=30"
FIRST, LAST = 2001, 2025
TILE, FIND_Z, COUNT_Z = 512, 8, 12
EARTH_M = 40075016.686
UA = {"User-Agent": "earthsift-build (open-source forest map)"}


def get(url: str, tries: int = 6) -> bytes | None:
    for k in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code in (204, 404):
                return None
            if k == tries - 1:
                raise
        except OSError:
            if k == tries - 1:
                raise
        time.sleep(5 * (k + 1))
    return None


def tile_rgba(z: int, x: int, y: int):
    data = get(TILES.format(z=z, x=x, y=y))
    return None if not data else Image.open(io.BytesIO(data)).convert("RGBA")


def tile_of(lon: float, lat: float, z: int) -> tuple[float, float]:
    n = 2 ** z
    s = math.sin(math.radians(lat))
    return (lon + 180) / 360 * n, (0.5 - math.log((1 + s) / (1 - s)) / (4 * math.pi)) * n


def lonlat(px: float, py: float, z: int) -> tuple[float, float]:
    world = 2 ** z * TILE
    lon = px / world * 360 - 180
    lat = math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * py / world))))
    return lon, lat


def rings(geometry) -> list[list[list[list[float]]]]:
    return [geometry["coordinates"]] if geometry["type"] == "Polygon" else geometry["coordinates"]


def inside_ring(x: float, y: float, ring) -> bool:
    hit = False
    j = len(ring) - 1
    for i in range(len(ring)):
        xi, yi = ring[i][0], ring[i][1]
        xj, yj = ring[j][0], ring[j][1]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi:
            hit = not hit
        j = i
    return hit


def inside(x: float, y: float, polys) -> bool:
    return any(inside_ring(x, y, p[0]) and not any(inside_ring(x, y, h) for h in p[1:]) for p in polys)


def centroid(polys, unwrap: bool = False) -> tuple[float, float]:
    """Area-weighted centre of the outer rings (holes ignored: a centre, not an area)."""
    a = cx = cy = 0.0
    for p in polys:
        ring = [[(x + 360 if unwrap and x < 0 else x), y] for x, y, *_ in p[0]]
        for (x0, y0), (x1, y1) in zip(ring, ring[1:] + ring[:1]):
            f = x0 * y1 - x1 * y0
            a += f
            cx += (x0 + x1) * f
            cy += (y0 + y1) * f
    if abs(a) < 1e-12:
        x, y = polys[0][0][0][:2]
        return x, y
    x = cx / (3 * a)
    return (x - 360 if x > 180 else x), cy / (3 * a)


def countries() -> tuple[list[dict], list[float]]:
    index = json.loads((DISTRICTS / "index.json").read_text(encoding="utf-8"))
    rows = list(csv.DictReader(io.StringIO(get(OWID).decode("utf-8"))))
    by: dict[str, dict] = {}
    world = [0.0] * (2024 - FIRST + 1)
    for r in rows:
        year, ha = int(r["year"]), float(r["tree_cover_loss_ha__category_total"] or 0)
        if not FIRST <= year <= 2024:
            continue
        if r["entity"] == "World":
            world[year - FIRST] = ha
        code = r["code"]
        if not code or code.startswith("OWID") or code not in index:
            continue
        c = by.setdefault(code, {"iso3": code, "name": r["entity"], "ha": [0.0] * (2024 - FIRST + 1)})
        c["ha"][year - FIRST] = ha
    for r in csv.DictReader(io.StringIO(get(OWID_FIRE).decode("utf-8"))):
        year, code = int(r["year"]), r["code"]
        if code in by and FIRST <= year <= 2024:
            by[code].setdefault("fire", [0.0] * (2024 - FIRST + 1))[year - FIRST] = float(r["tree_cover_loss_ha__category_wildfire"] or 0)
    for code, c in by.items():
        feats = json.loads((DISTRICTS / f"{code}.json").read_text(encoding="utf-8"))["features"]
        polys = [p for f in feats for p in rings(f["geometry"])]
        w, s, e, n = index[code][:4]
        lon, lat = centroid(polys, unwrap=e - w > 180)
        c["at"] = [round(lon, 3), round(lat, 3)]
        c["ha"] = [round(v) for v in c["ha"]]
        c["fire"] = [round(v) for v in c.get("fire", [0.0] * len(c["ha"]))]
    return sorted(by.values(), key=lambda c: -sum(c["ha"])), [round(v) for v in world]


def pakistan() -> list[dict]:
    feats = json.loads((DISTRICTS / "PAK.json").read_text(encoding="utf-8"))["features"]
    ds = []
    for f in feats:
        polys = rings(f["geometry"])
        xs = [pt[0] for p in polys for pt in p[0]]
        ys = [pt[1] for p in polys for pt in p[0]]
        ds.append({"p": f["properties"], "polys": polys, "box": (min(xs), min(ys), max(xs), max(ys)), "ha": [0.0] * (LAST - FIRST + 1)})
    west, south = min(d["box"][0] for d in ds), min(d["box"][1] for d in ds)
    east, north = max(d["box"][2] for d in ds), max(d["box"][3] for d in ds)

    # 1. Zoom 8: which 32x32 blocks (one zoom 12 tile each) hold any loss.
    x0, y0 = map(int, tile_of(west, north, FIND_Z))
    x1, y1 = map(int, tile_of(east, south, FIND_Z))
    coarse = [(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)]
    step = TILE // 2 ** (COUNT_Z - FIND_Z)
    wanted: set[tuple[int, int]] = set()
    with ThreadPoolExecutor(6) as pool:
        for (x, y), im in zip(coarse, pool.map(lambda t: tile_rgba(FIND_Z, *t), coarse)):
            if im is None:
                continue
            alpha = im.getchannel("A").load()
            for bj in range(0, TILE, step):
                for bi in range(0, TILE, step):
                    if any(alpha[i, j] for j in range(bj, bj + step) for i in range(bi, bi + step)):
                        k = 2 ** (COUNT_Z - FIND_Z)
                        wanted.add((x * k + bi // step, y * k + bj // step))
    print(f"zoom {FIND_Z}: {len(coarse)} tiles, {len(wanted)} zoom {COUNT_Z} tiles with loss", flush=True)

    # 2. Zoom 12: place each lost pixel in its district.
    unplaced = 0.0
    last = None

    def count(t):
        return t, tile_rgba(COUNT_Z, *t)

    done = 0
    with ThreadPoolExecutor(8) as pool:
        for (tx, ty), im in pool.map(count, sorted(wanted)):
            done += 1
            if done % 200 == 0:
                print(f"  {done}/{len(wanted)}", flush=True)
            if im is None:
                continue
            px = im.load()
            for j in range(TILE):
                lat = None
                for i in range(TILE):
                    r, _, b, a = px[i, j]
                    if a == 0 or b == 0 or b > LAST - FIRST + 1:
                        continue
                    lon, lat = lonlat(tx * TILE + i + 0.5, ty * TILE + j + 0.5, COUNT_Z)
                    m = EARTH_M * math.cos(math.radians(lat)) / (2 ** COUNT_Z * TILE)
                    ha = m * m / 10_000 * r / 255
                    # Neighbouring pixels are usually in the same district as the last one.
                    if last is not None and inside(lon, lat, last["polys"]):
                        d = last
                    else:
                        d = next((d for d in ds if d["box"][0] <= lon <= d["box"][2] and d["box"][1] <= lat <= d["box"][3] and inside(lon, lat, d["polys"])), None)
                    if d is None:
                        unplaced += ha
                        continue
                    last = d
                    d["ha"][b - 1] += ha
    print(f"outside Pakistan's GAUL districts (neighbours, Kashmir): {unplaced:,.0f} ha", flush=True)
    out = []
    for d in ds:
        lon, lat = centroid(d["polys"])
        out.append({"name": d["p"]["name"], "admin1": d["p"]["admin1"], "code": d["p"]["code"], "at": [round(lon, 3), round(lat, 3)], "ha": [round(v, 1) for v in d["ha"]]})
    return sorted(out, key=lambda d: -sum(d["ha"]))


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    world_rows, world = countries()
    print(f"{len(world_rows)} countries; world 2024: {world[-1]:,} ha", flush=True)
    old = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else None
    # --countries-only keeps the slow district count from the last full run.
    districts = old["pakistan"]["rows"] if old and "--countries-only" in sys.argv else pakistan()
    pk = next(c for c in world_rows if c["iso3"] == "PAK")
    print(f"Pakistan 2001-2024: GFW {sum(pk['ha']):,} ha (includes Gilgit-Baltistan and Azad Kashmir); "
          f"districts here {sum(sum(d['ha'][:24]) for d in districts):,.0f} ha", flush=True)
    OUT.write_text(json.dumps({
        "made": time.strftime("%Y-%m-%d"),
        "countries": {"first": FIRST, "last": 2024, "world": world, "rows": world_rows,
                      "source": "Global Forest Watch (Hansen et al. / UMD; wildfire share from Sims et al. 2025 drivers), via Our World in Data, CC BY 4.0"},
        "pakistan": {"first": FIRST, "last": LAST, "rows": districts,
                     "source": "Counted by Earthsift from Global Forest Watch tiles (Hansen et al. / UMD) in FAO GAUL 2024 districts"},
    }, separators=(",", ":")), encoding="utf-8")
    print(f"wrote {OUT} ({OUT.stat().st_size // 1024} KB)")
