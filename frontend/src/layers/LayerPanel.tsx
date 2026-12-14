/** Left panel: what is drawn on the globe, and where it comes from. */
import { useEffect, useRef, useState } from "react";

import { LegendBar } from "../analysis/charts";
import { SENTINEL2_FIRST_YEAR, datasetForYear } from "../app/logic";
import { useStore } from "../app/store";
import { type Overlay, type RenderId, hasLayers } from "../app/types";
import { KindBadge } from "../ui/KindBadge";
import { aqiBand } from "../area/air";
import { LEVEL_COLOUR, LEVEL_LABEL, type RiverNow } from "../area/riverWatch";
import { FOG_COLOUR, fogLevel, visibilityText } from "../area/fog";
import { STRESS, type CityFeels, stressOf } from "../area/thermal";
import { FIRE_RGB, LOSS_GRADIENT, LOSS_PERIODS, OTHER_RGB } from "../area/forestLoss";
import { ForestWatchList } from "./ForestWatchList";
import { VIEW_MODES } from "../globe/viewModes";
import { EARTH_LAYERS, earthLayer } from "../globe/earthToday";
import { saveFigure } from "../ui/saveFigure";
import { startTimelapse, stopTimelapse } from "../ui/timelapse";
import { getGlobe } from "../globe/GlobeViewer";
import { fetchWind, fieldCsv } from "../globe/wind";
import { downloadText } from "../analysis/download";

const RENDER_OPTIONS: { id: RenderId; label: string; hint: string }[] = [
  { id: "truecolor", label: "True colour", hint: "Red, green, blue" },
  { id: "falsecolor", label: "False colour", hint: "Near-infrared, red, green. Vegetation appears red" },
  { id: "ndvi", label: "NDVI", hint: "Vegetation" },
  { id: "ndwi", label: "NDWI", hint: "Open water" },
  { id: "mndwi", label: "MNDWI", hint: "Open water, built-up suppressed" },
  { id: "ndbi", label: "NDBI", hint: "Built-up and bare surfaces" },
];
const OVERLAY_LABELS: Record<string, string> = {
  change: "Change",
  before: "Before",
  after: "After",
  flood: "Flood extent",
  persistence: "Persistence",
  growth: "Urban growth",
  severity: "Burn severity",
  vv_before: "Radar before",
  vv_flood: "Radar flood",
  vv_after: "Radar after",
};

export function LayerPanel() {
  const s = useStore();
  const earth = earthLayer(s.earthLayer);
  // Closed at first so a newcomer sees the globe, not imagery settings; it opens on its
  // own the first time Explore is chosen on a wide screen, where the imagery is the point.
  const [open, setOpen] = useState(false);
  const opened = useRef(false);
  useEffect(() => {
    if (s.mode === "explore" && !s.introOpen && !opened.current && window.innerWidth > 800) {
      opened.current = true;
      setOpen(true);
    }
  }, [s.mode, s.introOpen]);
  const dataset = datasetForYear(s.preferredDataset, s.year);
  const sentinelBlocked = s.preferredDataset === "sentinel2" && dataset === "landsat";
  const mapped = hasLayers(s.result) ? s.result : null;
  const overlays: Record<string, Overlay> = mapped?.overlays ?? {};
  const shown = s.overlay.key ? overlays[s.overlay.key] : undefined;

  return (
    <aside className={`panel left${open ? "" : " collapsed"}`} aria-label="Layers">
      <button className="panel-toggle" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span>Layers</span><span aria-hidden="true">{open ? "−" : "+"}</span>
      </button>
      {open && (
        <div className="panel-body">
          <h2 className="sr-only">Layers</h2>
          <section>
            <header className="row">
              <label className="check">
                <input type="checkbox" checked={s.imageryVisible}
                  onChange={(e) => s.set({ imageryVisible: e.target.checked })} />
                <span>Satellite year layer</span>
              </label>
              {s.layerInfo && <KindBadge kind={s.layerInfo.valueKind} />}
            </header>
            <div className="seg" role="radiogroup" aria-label="Satellite archive">
              {(["landsat", "sentinel2"] as const).map((id) => (
                <button key={id} role="radio" aria-checked={s.preferredDataset === id}
                  className={s.preferredDataset === id ? "on" : ""}
                  onClick={() => s.set({ preferredDataset: id })}>
                  {id === "landsat" ? "Landsat · 30 m" : "Sentinel-2 · 10 m"}
                </button>
              ))}
            </div>
            {sentinelBlocked && (
              <p className="note">
                Sentinel-2 starts in {SENTINEL2_FIRST_YEAR}. Showing Landsat for {s.year}.
              </p>
            )}
            <div className="options" role="radiogroup" aria-label="Rendering">
              {RENDER_OPTIONS.map((option) => (
                <button key={option.id} role="radio" aria-checked={s.render === option.id} title={option.hint}
                  className={s.render === option.id ? "on" : ""} onClick={() => s.set({ render: option.id })}>
                  {option.label}
                </button>
              ))}
            </div>
            <label className="slider">
              <span>Opacity</span>
              <input type="range" min={0} max={1} step={0.05} value={s.imageryOpacity}
                onChange={(e) => s.set({ imageryOpacity: Number(e.target.value) })} />
            </label>
            {s.layerInfo && (
              <div className="layer-meta">
                <strong>{s.layerInfo.title}</strong>
                <p>{s.layerInfo.description}</p>
                {s.layerInfo.legend && <LegendBar {...s.layerInfo.legend} label={s.layerInfo.render.toUpperCase()} />}
                <p className="muted">{s.layerInfo.compositing}</p>
                {s.layerInfo.note && <p className="note">{s.layerInfo.note}</p>}
                <p className="muted">
                  Visible from regional zoom (level {s.layerInfo.minZoom}) inward.{" "}
                  {s.layerInfo.dataset.provider}, {s.layerInfo.dataset.processing_level}.
                </p>
              </div>
            )}
          </section>

          {mapped && (
            <section>
              <header className="row"><h3>Analysis result</h3><KindBadge kind={mapped.valueKind} /></header>
              <div className="options" role="radiogroup" aria-label="Result layer">
                {Object.entries(overlays).filter(([key]) => !/^y\d{4}$/.test(key)).map(([key, overlay]) => (
                  <button key={key} role="radio" aria-checked={s.overlay.key === key} title={overlay.title}
                    className={s.overlay.key === key ? "on" : ""}
                    onClick={() => s.setOverlay({ key: s.overlay.key === key ? null : key })}>
                    {OVERLAY_LABELS[key] ?? key}
                  </button>
                ))}
              </div>
              {shown && (
                <>
                  {"classes" in shown.legend ? (
                    <ul className="class-legend">
                      {shown.legend.classes.map((c) => (
                        <li key={c.label}><i className="swatch" style={{ background: c.color }} aria-hidden="true" />{c.label}</li>
                      ))}
                    </ul>
                  ) : (
                    <LegendBar {...shown.legend} label={shown.legend.unit ? `${shown.title} (${shown.legend.unit})` : shown.title} />
                  )}
                  <label className="slider">
                    <span>Opacity</span>
                    <input type="range" min={0} max={1} step={0.05} value={s.overlay.opacity}
                      onChange={(e) => s.setOverlay({ opacity: Number(e.target.value) })} />
                  </label>
                </>
              )}
              <label className="check">
                {mapped.type !== "water" && mapped.type !== "urban" && (
                  <input type="checkbox" checked={s.overlay.detections}
                    onChange={(e) => s.setOverlay({ detections: e.target.checked })} />
                )}
                {mapped.type === "water" || mapped.type === "urban" ? (
                  <span className="muted">Yearly maps are chosen in the analysis panel.</span>
                ) : mapped.type === "flood" ? (
                  <span>{mapped.provenance.computedOn === "browser" ? "Boxes around the largest flooded areas" : "Outlines of flooded areas"}</span>
                ) : (
                  <span>Detected regions <i className="swatch loss" aria-hidden="true" /> decrease{" "}
                    <i className="swatch gain" aria-hidden="true" /> increase</span>
                )}
              </label>
            </section>
          )}

          <section>
            <label className="check">
              <input type="checkbox" checked={s.labelsVisible} onChange={(e) => s.set({ labelsVisible: e.target.checked })} />
              <span>Place names and boundaries</span>
            </label>
            <label className="check">
              <input type="checkbox" checked={s.cloudsOn} onChange={(e) => s.set({ cloudsOn: e.target.checked })} />
              <span>Clouds, past 24 hours <kbd>K</kbd></span>
            </label>
            <label className="check">
              <input type="checkbox" checked={s.airOn} onChange={(e) => s.set({ airOn: e.target.checked })} />
              <span>Air quality at major cities <kbd>Q</kbd></span>
            </label>
            {s.airOn && <AirHotspots />}
            <label className="check">
              <input type="checkbox" checked={s.feelsOn} onChange={(e) => s.set({ feelsOn: e.target.checked })} />
              <span>Cold and heat, feels like now <kbd>T</kbd></span>
            </label>
            {s.feelsOn && <FeelsList />}
            <label className="check">
              <input type="checkbox" checked={s.fogOn} onChange={(e) => s.set({ fogOn: e.target.checked })} />
              <span>Fog and visibility now <kbd>F</kbd></span>
            </label>
            {s.fogOn && <FogList />}
            <label className="check">
              <input type="checkbox" checked={s.riversOn} onChange={(e) => s.set({ riversOn: e.target.checked })} />
              <span>Rivers now and next 30 days</span>
            </label>
            {s.riversOn && <RiverList />}
            <label className="check">
              <input type="checkbox" checked={s.satellitesOn} onChange={(e) => s.set({ satellitesOn: e.target.checked })} />
              <span>Landsat and Sentinel satellites, live <kbd>G</kbd></span>
            </label>
            {s.satellitesOn && (
              <p className="muted">
                Where Landsat 8 and 9 (green), Sentinel-2A, 2B and 2C (ochre) and Sentinel-1A and 1C (blue) are now, at their true height,
                with the next 90 minutes of orbit. Orbits from CelesTrak; open an area to see when each next passes over it.
              </p>
            )}
            <label className="check">
              <input type="checkbox" checked={s.windOn} onChange={(e) => s.set({ windOn: e.target.checked })} />
              <span>Surface wind now <kbd>B</kbd></span>
            </label>
            {s.windOn && (
              <p className="muted">
                {s.windTime ? `Wind 10 m above the ground at ${s.windTime.slice(11)} UTC` : "Loading the wind…"}: slate under 4 m/s, sage to 8, ochre to 13,
                terracotta above. Open-Meteo forecast models on a 10° grid between 60° S and 70° N, so it shows the big weather systems, not local gusts.
                {" "}<strong>Click any place</strong> for its wind now, the next 7 days and a wind rose.{" "}
                <button className="link" onClick={() => void fetchWind().then((f) => downloadText(`earthsift-world-wind-${f.time.slice(0, 13)}.csv`, "text/csv", fieldCsv(f)))}>Download the world grid (CSV)</button>
              </p>
            )}
            <div className="field">
              <span>View <kbd>V</kbd></span>
              <div className="seg" role="radiogroup" aria-label="View">
                {VIEW_MODES.map((m) => (
                  <button key={m.id} role="radio" aria-checked={s.viewMode === m.id} className={s.viewMode === m.id ? "on" : ""} onClick={() => s.set({ viewMode: m.id })}>{m.label}</button>
                ))}
              </div>
              {s.viewMode !== "standard" && <p className="muted">A filter over the globe by brightness, to see patterns; not a measurement. The thermal look is not temperature.</p>}
            </div>
            <label className="check">
              <input type="checkbox" checked={s.readoutOn} onChange={(e) => s.set({ readoutOn: e.target.checked })} />
              <span>Readout: time, pointer position and height</span>
            </label>
            <label className="check">
              <input type="checkbox" checked={s.dayNightOn} onChange={(e) => s.set({ dayNightOn: e.target.checked })} />
              <span>Day and night now</span>
            </label>
            <label className="check">
              <input type="checkbox" checked={s.populationOn} onChange={(e) => s.set({ populationOn: e.target.checked })} />
              <span>Population density, 2020</span>
            </label>
            <label className="check">
              <input type="checkbox" checked={s.forestLossFrom !== null} onChange={(e) => s.set({ forestLossFrom: e.target.checked ? 2001 : null })} />
              <span>Tree cover loss since 2001</span>
            </label>
            {s.forestLossFrom !== null && (
              <div className="muted">
                <label className="field">
                  <span>Show loss</span>
                  <select value={s.forestLossFrom} onChange={(e) => s.set({ forestLossFrom: Number(e.target.value) })}>
                    {LOSS_PERIODS.map((p) => <option key={p.id} value={p.from}>{p.label}</option>)}
                  </select>
                </label>
                <label className="field">
                  <span>Colour by</span>
                  <select value={s.forestLossCause ? "cause" : "year"} onChange={(e) => s.set({ forestLossCause: e.target.value === "cause" })}>
                    <option value="year">Year of loss</option>
                    <option value="cause">Cause: fire or other</option>
                  </select>
                </label>
                {s.forestLossCause ? (
                  <p>
                    <span className="swatch" style={{ background: `rgb(${FIRE_RGB.join(",")})` }} aria-hidden="true" /> Fire{" "}
                    <span className="swatch" style={{ background: `rgb(${OTHER_RGB.join(",")})` }} aria-hidden="true" /> Other loss: clearing, logging, storms, disease
                    <br />Fire from the University of Maryland&apos;s loss-from-fires map (Tyukavina et al. 2022), the same 30 m pixels and years.
                  </p>
                ) : (
                  <>
                    <div className="pop-legend" style={{ background: LOSS_GRADIENT }} aria-hidden="true" />
                    <div className="pop-scale"><span>2001</span><span>2013</span><span>2025</span></div>
                  </>
                )}
                <p>Where tree cover (at least 30% canopy in 2000) was lost, from the 30 m Landsat record (Hansen et al., University of Maryland, via Global Forest Watch). Loss includes clearing, fire, storms and harvests in plantations, so it is not all deforestation, and regrowth is not shown. Click any place for the hectares lost each year within 5 km; for a drawn area, open <strong>Analyse → Forests</strong>.</p>
                <ForestWatchList />
              </div>
            )}
            <label className="check">
              <input type="checkbox" checked={s.waterHistoryOn} onChange={(e) => s.set({ waterHistoryOn: e.target.checked })} />
              <span>Water since 1984: rivers, lakes and past floods</span>
            </label>
            {s.waterHistoryOn && (
              <div className="muted">
                <div className="pop-legend" style={{ background: "linear-gradient(90deg, rgba(255,0,0,0.25), rgb(128,0,128), rgb(0,0,255))" }} aria-hidden="true" />
                <div className="pop-scale"><span>Water rarely</span><span>Always</span></div>
                <p>How often each 30 m spot was water in Landsat images, 1984 to 2021 (JRC Global Surface Water). Red: occasional, such as past floods; blue: permanent.</p>
              </div>
            )}
            {s.populationOn && (
              <div className="muted">
                <div className="pop-legend" aria-hidden="true" />
                <div className="pop-scale"><span>&lt;1</span><span>150</span><span>500</span><span>1,000+ people/km²</span></div>
                <p>
                  NASA SEDAC Gridded Population of the World v4, about 1 km, from census counts spread evenly within each
                  census area, so detail follows the size of a country&apos;s census units. Modelled, not observed.
                </p>
              </div>
            )}
            <div className="field">
              <span>Earth today, from NASA</span>
              <div className="seg" role="radiogroup" aria-label="Earth today">
                {[{ id: null, label: "Off" }, ...EARTH_LAYERS].map((l) => (
                  <button key={l.id ?? "off"} role="radio" aria-checked={s.earthLayer === l.id} className={s.earthLayer === l.id ? "on" : ""}
                    onClick={() => s.set({ earthLayer: l.id })}>{l.label}</button>
                ))}
              </div>
              {earth && (
                <div className="muted">
                  <div className="pop-legend" style={{ background: `linear-gradient(90deg, ${earth.stops})` }} aria-hidden="true" />
                  <div className="pop-scale">{earth.scale.map((v) => <span key={v}>{v}</span>)}</div>
                  <p>{earth.note}</p>
                </div>
              )}
            </div>
            <label className="check">
              <input type="checkbox" checked={s.rainOn} onChange={(e) => s.set({ rainOn: e.target.checked })} />
              <span>Rain, past 3 hours <kbd>W</kbd></span>
            </label>
            {s.rainOn && (
              <p className="muted">
                {s.rainTime
                  ? `Rain rate at ${s.rainTime.slice(11, 16)} UTC on ${s.rainTime.slice(0, 10)}, from NASA's GPM satellites (IMERG, about 10 km). The newest map is usually 4 to 8 hours old. Green is light rain, yellow to red heavy rain, blue snow.`
                  : "Finding the newest rain map from NASA…"}
              </p>
            )}
            {s.cloudsOn && (
              <p className="muted">
                {s.cloudInfo?.time
                  ? `Infrared cloud map, ${s.cloudInfo.time.slice(0, 16).replace("T", " ")} UTC (${s.cloudInfo.loaded} of 8 loaded). EUMETSAT, from Meteosat, GOES and Himawari. Fades as you zoom in.`
                  : "Loading the latest cloud map from EUMETSAT…"}
              </p>
            )}
            <button className="link" onClick={() => void saveFigure()} title="A PNG of this view with title, scale bar, north arrow, legend and credits, for a report (I)">Save map image <kbd>I</kbd></button>
            {s.timelapse ? (
              <p className="timelapse-status" role="status">
                Recording {s.timelapse.year} ({s.timelapse.done + 1} of {s.timelapse.total})…{" "}
                <button className="link" onClick={stopTimelapse}>Stop</button>
              </p>
            ) : (
              <button className="link" onClick={() => void startTimelapse()} title="A video of this view through the years, one frame a year once its imagery has loaded">Save time-lapse video</button>
            )}
            <button className="link" onClick={() => s.set({ sourcesOpen: true })}>Data sources</button>
          </section>
        </div>
      )}
    </aside>
  );
}

/** The coldest and hottest cities by "feels like" now, each a button that opens its card. */
function FeelsList() {
  const cities = useStore((s) => s.cityFeels);
  if (!cities) return <p className="muted">Reading the temperature at 476 cities…</p>;
  if (!cities.length) return null;
  const open = (c: CityFeels) => { void getGlobe()?.flyTo(c.lon, c.lat, 400_000, 2); useStore.getState().set({ whatsHere: { lon: c.lon, lat: c.lat } }); };
  const row = (c: CityFeels) => (
    <li key={`${c.name}${c.country}`}>
      <button className="link" onClick={() => open(c)}>
        <span className="swatch" style={{ background: STRESS[stressOf(c.feels)].colour }} aria-hidden="true" /> {c.name}, {c.country}: feels {Math.round(c.feels)} °C
      </button>
    </li>
  );
  return (
    <div className="muted">
      <p>Coldest now (feels like):</p>
      <ul className="facts-list">{[...cities].reverse().slice(0, 5).map(row)}</ul>
      <p>Hottest now:</p>
      <ul className="facts-list">{cities.slice(0, 5).map(row)}</ul>
      <p><strong>Click any place</strong> for its feels-like temperature now, what to do about it, and each day's coldest and hottest hour for 7 days. The globe marks cities feeling 0 °C or colder, or 32 °C or hotter.</p>
    </div>
  );
}

/** The cities in fog now, thickest first, each a button that opens its visibility card. */
function FogList() {
  const cities = useStore((s) => s.cityFog);
  if (!cities) return <p className="muted">Reading the visibility at 476 cities…</p>;
  const foggy = cities.filter((c) => c.vis < 1000);
  return (
    <div className="muted">
      <p>{foggy.length ? `Fog now (visibility under 1 km) at ${foggy.length} of ${cities.length} cities, thickest first:` : `No fog at any of ${cities.length} major cities right now; pale dots mark mist under 2 km.`}</p>
      {foggy.length > 0 && (
        <ul className="facts-list">
          {foggy.slice(0, 10).map((c) => (
            <li key={`${c.name}${c.country}`}>
              <button className="link" onClick={() => { void getGlobe()?.flyTo(c.lon, c.lat, 400_000, 2); useStore.getState().set({ whatsHere: { lon: c.lon, lat: c.lat } }); }}>
                <span className="swatch" style={{ background: FOG_COLOUR[fogLevel(c.vis)] }} aria-hidden="true" /> {c.name}, {c.country}: {visibilityText(c.vis)}
              </button>
            </li>
          ))}
        </ul>
      )}
      <p><strong>Click any place</strong> for its visibility now, the foggy hours of the next 3 days and what they mean on the road. Modelled visibility: fog is hard to forecast, so check motorway and airport updates too.</p>
    </div>
  );
}

/** The watched rivers running highest, each a button that opens its flow card. */
function RiverList() {
  const rivers = useStore((s) => s.riverWatch);
  if (!rivers) return <p className="muted">Reading the flow of about 60 large rivers…</p>;
  const open = (r: RiverNow) => { void getGlobe()?.flyTo(r.lon, r.lat, 300_000, 2); useStore.getState().set({ whatsHere: { lon: r.lon, lat: r.lat, river: true } }); };
  const row = (r: RiverNow) => (
    <li key={`${r.river}${r.place}`}>
      <button className="link" onClick={() => open(r)}>
        <span className="swatch" style={{ background: LEVEL_COLOUR[r.level] }} aria-hidden="true" /> {r.river} at {r.place}: {LEVEL_LABEL[r.level].toLowerCase()}
      </button>
    </li>
  );
  const raised = rivers.filter((r) => r.level !== "normal" && r.level !== "below");
  return (
    <div className="muted">
      <p>{raised.length ? `Running high or heading for a flood peak (${raised.length} of ${rivers.length}):` : `All ${rivers.length} watched rivers are at or below their usual flow.`}</p>
      {raised.length > 0 && <ul className="facts-list">{raised.slice(0, 10).map(row)}</ul>}
      <details className="air-ranking">
        <summary>All {rivers.length} rivers</summary>
        <ol>{rivers.map(row)}</ol>
      </details>
      <p><strong>Click any river</strong>, here or on the globe, for its flow, the usual for the week, the 30-day forecast and its record. GloFAS flood model, about 5 km: modelled flow, not gauge readings or flood warnings.</p>
    </div>
  );
}

/** The cities with the worst air right now, each a button that flies there. */
function AirHotspots() {
  const cityAir = useStore((s) => s.cityAir);
  if (!cityAir) return <p className="muted">Reading the air at 476 cities…</p>;
  if (cityAir.length === 0) return null;
  return (
    <div className="muted">
      <p>Worst air now (US AQI, CAMS model through Open-Meteo, about 40 km across):</p>
      <ul className="facts-list">
        {cityAir.slice(0, 10).map((c) => (
          <li key={`${c.name}${c.country}`}>
            <button className="link" onClick={() => void getGlobe()?.flyTo(c.lon, c.lat, 400_000, 2)}>
              <span className="swatch" style={{ background: aqiBand(c.usAqi).colour }} aria-hidden="true" /> {c.name}, {c.country}: {c.usAqi}
            </button>
          </li>
        ))}
      </ul>
      <details className="air-ranking">
        <summary>All {cityAir.length} cities, worst first</summary>
        <ol>
          {cityAir.map((c) => (
            <li key={`${c.name}${c.country}`}>
              <button className="link" onClick={() => void getGlobe()?.flyTo(c.lon, c.lat, 400_000, 2)}>
                <span className="swatch" style={{ background: aqiBand(c.usAqi).colour }} aria-hidden="true" /> {c.name}, {c.country}: {c.usAqi}
              </button>
            </li>
          ))}
        </ol>
      </details>
      <p><strong>Click any place</strong> for its air now, the next 5 days and the cleanest hours. Above 500 is beyond the index, usually desert dust. Regional air, not a street-level reading or a health warning.</p>
    </div>
  );
}
