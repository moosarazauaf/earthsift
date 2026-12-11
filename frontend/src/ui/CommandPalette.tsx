/**
 * One box for everything (Ctrl K or ⌘ K): places, live feeds, map layers,
 * analyses and tools, and anything else goes to Sentri as a question. Arrow
 * keys move, Enter runs, Esc closes.
 */
import { useEffect, useMemo, useRef, useState } from "react";

import { api } from "../app/api";
import { useStore } from "../app/store";
import { EARTH_LAYERS } from "../globe/earthToday";
import { getGlobe } from "../globe/GlobeViewer";
import { bestPlace, placeLabel } from "../ask/request";
import { type Command, matchCommands } from "./commandMatch";
import { Icon, type IconName } from "./Icon";
import { resolve } from "../app/theme";
import { ANALYSES } from "./modes";
import { saveFigure } from "./saveFigure";
import { shareUrl } from "./TopBar";

type S = ReturnType<typeof useStore.getState>;

function commands(s: S): Command[] {
  const set = s.set;
  const go = (patch: Partial<S>) => set({ introOpen: false, ...patch });
  const layer = (id: string, label: string, key: keyof S, keys?: string, words?: string): Command =>
    ({ id, group: "Layers", label, keys, words, on: Boolean(s[key]), run: () => go({ [key]: !s[key] } as Partial<S>) });
  return [
    ...s.places.map((p): Command => ({ id: `place:${p.id}`, group: "Places", label: p.label, hint: "Saved place", words: "my places saved", run: () => s.openPlace(p) })),
    { id: "live", group: "Live", label: "Live hazards", hint: "News, agency alerts and live feeds", keys: "L", words: "now today disasters", run: () => go({ mode: "live" }) },
    { id: "storms", group: "Live", label: "Storm tracker", hint: "Hurricanes, typhoons and cyclones of the past 30 days", words: "hurricane typhoon cyclone tropical", run: () => go({ mode: "live", liveTab: "storms" }) },
    { id: "quakes", group: "Live", label: "Earthquakes, past 7 days", on: s.quakesOn, words: "earthquake quake seismic usgs", run: () => go({ mode: "live", quakesOn: !s.quakesOn }) },
    { id: "alerts", group: "Live", label: "Agency alerts", hint: "GDACS red and orange alerts", words: "gdacs warning", run: () => go({ mode: "live", liveTab: "alerts" }) },
    { id: "news", group: "Live", label: "Hazards in the news", keys: "N", words: "news stories", run: () => go({ mode: "live", liveTab: "news", selectedStory: null }) },
    layer("air", "Air quality", "airOn", "Q", "smog aqi pm2.5 pollution"),
    { id: "loss", group: "Layers", label: "Tree cover loss since 2001", on: s.forestLossFrom !== null, words: "deforestation forest loss trees logging clearing", run: () => go({ forestLossFrom: s.forestLossFrom === null ? 2001 : null }) },
    layer("feels", "Cold and heat, feels like now", "feelsOn", "T", "cold wave wind chill heat index temperature heatwave frost feels like"),
    layer("fog", "Fog and visibility now", "fogOn", "F", "fog visibility mist haze motorway smog travel"),
    layer("rivers", "Rivers now and next 30 days", "riversOn", undefined, "river flow discharge flood forecast water level indus"),
    layer("wind", "Surface wind now", "windOn", "B", "wind map gusts"),
    layer("rain", "Rain, past 3 hours", "rainOn", "W", "precipitation snow"),
    layer("clouds", "Clouds, past 24 hours", "cloudsOn", "K", "satellite cloud"),
    layer("sats", "Landsat and Sentinel satellites, live", "satellitesOn", "G", "orbit tracker"),
    layer("pop", "Population density, 2020", "populationOn", undefined, "people density"),
    layer("water", "Water since 1984", "waterHistoryOn", undefined, "rivers lakes floods history"),
    layer("daynight", "Day and night now", "dayNightOn", undefined, "terminator sunlight"),
    ...EARTH_LAYERS.map((l): Command => ({ id: `earth:${l.id}`, group: "Layers", label: l.label, hint: "Earth today", on: s.earthLayer === l.id, run: () => go({ earthLayer: s.earthLayer === l.id ? null : l.id }) })),
    ...ANALYSES.map((a, i): Command => ({ id: `analysis:${a.id}`, group: "Analyses", label: `${a.label}: ${a.question}`, hint: a.detail, keys: `Shift ${i + 1}`, run: () => go({ mode: a.id }) })),
    ...(s.aoi ? [
      { id: "overview", group: "Tools", label: `Overview of ${s.aoi.label}`, keys: "O", words: "area summary risk", run: () => go({ mode: "area" }) } as Command,
      { id: "save", group: "Tools", label: `Save ${s.aoi.label} to My places`, keys: "Shift S", run: () => s.saveCurrentPlace() } as Command,
    ] : []),
    { id: "point", group: "Tools", label: "Click a spot to open its overview", keys: "A", words: "analyse here identify", run: () => go({ drawTool: "point" }) },
    { id: "measure", group: "Tools", label: "Measure a distance or an area", keys: "D", words: "ruler distance area", run: () => go({ drawTool: "measure", measure: [] }) },
    { id: "rect", group: "Tools", label: "Draw a rectangle", keys: "R", words: "area aoi", run: () => go({ drawTool: "rectangle" }) },
    { id: "poly", group: "Tools", label: "Draw a polygon", keys: "P", words: "area aoi", run: () => go({ drawTool: "polygon" }) },
    { id: "places", group: "Tools", label: "My places", hint: "Saved areas, their weather and hazards nearby", keys: "M", run: () => go({ placesOpen: true }) },
    { id: "reset", group: "Tools", label: "Back to the whole Earth", keys: "H", words: "reset home view", run: () => void getGlobe()?.resetView() },
    { id: "share", group: "Tools", label: "Copy a link to this view", keys: "S", words: "share url", run: () => { const url = shareUrl(); window.history.replaceState(null, "", url); void navigator.clipboard?.writeText(url).then(() => set({ notice: "Link to this view copied." }), () => set({ notice: "The link is in the address bar." })); } },
    { id: "figure", group: "Tools", label: "Save the map as an image", keys: "I", words: "png export figure screenshot", run: () => void saveFigure() },
    { id: "keys", group: "Tools", label: "Keyboard shortcuts", keys: "?", run: () => set({ shortcutsOpen: true }) },
    { id: "theme", group: "Tools", label: resolve(s.theme) === "dark" ? "Use the light theme" : "Use the dark theme", words: "theme appearance mode light dark night day", run: () => s.setTheme(resolve(s.theme) === "dark" ? "light" : "dark") },
    ...(s.theme !== "system" ? [{ id: "theme-system", group: "Tools", label: "Follow the device's light or dark setting", words: "theme appearance system auto", run: () => s.setTheme("system") } as Command] : []),
  ];
}

interface Found { lat: number; lon: number; label: string; detail: string }

const ICONS: Record<Command["group"], IconName> = { Places: "home", Live: "live", Layers: "map", Analyses: "scale", Tools: "ruler", Ask: "send" };

export function CommandPalette() {
  const open = useStore((s) => s.paletteOpen);
  const set = useStore((s) => s.set);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [found, setFound] = useState<Found[]>([]);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);

  // Ctrl K or ⌘ K opens it from anywhere, even while typing in a field.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); set({ paletteOpen: !useStore.getState().paletteOpen }); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [set]);
  useEffect(() => { if (open) { setQuery(""); setActive(0); setFound([]); window.setTimeout(() => input.current?.focus(), 0); } }, [open]);

  // Places from OpenStreetMap, once typing pauses.
  useEffect(() => {
    const q = query.trim();
    if (!open || q.length < 3) { setFound([]); return; }
    let live = true;
    const timer = window.setTimeout(() => {
      api.geocode(q).then(({ results }) => {
        if (!live) return;
        const best = bestPlace(results);
        const ordered = best ? [best, ...results.filter((r) => r !== best)] : results;
        setFound(ordered.filter((r) => !/road|street|highway|railway|building|house|amenity|shop/i.test(r.kind)).slice(0, 4)
          .map((r) => ({ lat: r.lat, lon: r.lon, label: placeLabel(r, results), detail: r.name.split(",").slice(1, 4).join(",").trim() })));
      }, () => { if (live) setFound([]); });
    }, 350);
    return () => { live = false; window.clearTimeout(timer); };
  }, [query, open]);

  const items = useMemo(() => {
    if (!open) return [];
    const s = useStore.getState();
    const placeCmds: Command[] = found.map((f, i) => ({ id: `found:${i}`, group: "Places", label: f.label, hint: f.detail, run: () => { s.set({ introOpen: false, whatsHere: { lon: f.lon, lat: f.lat } }); void getGlobe()?.flyTo(f.lon, f.lat, 250_000, 2); } }));
    const q = query.trim();
    const ask: Command[] = q ? [{ id: "ask", group: "Ask", label: `Ask Sentri: "${q}"`, hint: "Plain-words questions, analyses and checks", run: () => s.set({ introOpen: false, agentOpen: true, agentDraft: { text: q, send: true } }) }] : [];
    // A command that fits ("storm" finds the tracker) leads; places lead only when nothing else fits ("Lahore").
    const cmds = matchCommands(commands(s), q);
    return [...(cmds.length ? [...cmds, ...placeCmds] : [...placeCmds, ...cmds]), ...ask].filter((c, i, all) => all.findIndex((x) => x.id === c.id) === i);
  }, [open, query, found]);

  useEffect(() => { setActive(0); }, [query, found]);
  useEffect(() => { list.current?.querySelector<HTMLElement>(`[data-i="${active}"]`)?.scrollIntoView({ block: "nearest" }); }, [active]);
  if (!open) return null;

  const run = (c: Command | undefined) => {
    if (!c) return;
    set({ paletteOpen: false });
    c.run();
    // A layer or feed switched from here says what it did, as the toast in the reference designs does.
    if (c.on !== undefined) set({ notice: `${c.label}: ${c.on ? "off" : "on"}` });
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, items.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === "Home") { e.preventDefault(); setActive(0); }
    else if (e.key === "End") { e.preventDefault(); setActive(items.length - 1); }
    else if (e.key === "Enter") { e.preventDefault(); run(items[active]); }
    else if (e.key === "Escape") { e.preventDefault(); set({ paletteOpen: false }); }
  };
  let last = "";
  return (
    <div className="palette-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) set({ paletteOpen: false }); }}>
      <div className="palette" role="dialog" aria-modal="true" aria-label="Find a place, layer, analysis or tool">
        <label className="palette-search">
          <Icon name="search" />
          <input ref={input} value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={onKey}
            placeholder="Search places, layers, analyses and tools, or ask…" role="combobox" aria-expanded="true"
            aria-controls="palette-list" aria-activedescendant={items[active] ? `palette-${active}` : undefined} aria-autocomplete="list" />
          <kbd>Esc</kbd>
        </label>
        <ul id="palette-list" ref={list} role="listbox" aria-label="Results">
          {items.map((c, i) => {
            const head = c.group !== last ? c.group : null;
            last = c.group;
            return (
              <li key={c.id} role="presentation">
                {head && <p className="palette-group" aria-hidden="true">{head}</p>}
                <button id={`palette-${i}`} data-i={i} role="option" aria-selected={i === active} className={i === active ? "on" : ""}
                  onMouseMove={() => setActive(i)} onClick={() => run(c)} tabIndex={-1}>
                  <span className="palette-icon" aria-hidden="true"><Icon name={ICONS[c.group]} size={15} /></span>
                  <span className="palette-text"><strong>{c.label}</strong>{c.hint && <em>{c.hint}</em>}</span>
                  {c.on !== undefined && <span className={c.on ? "palette-state on" : "palette-state"}>{c.on ? "On" : "Off"}</span>}
                  {c.keys && <span className="palette-keys">{c.keys.split(" ").map((k) => <kbd key={k}>{k}</kbd>)}</span>}
                </button>
              </li>
            );
          })}
          {items.length === 0 && <li className="muted palette-empty">Nothing found. Press Enter to ask Sentri.</li>}
        </ul>
        <p className="palette-foot"><kbd>↑</kbd><kbd>↓</kbd> move <kbd>↵</kbd> open <span className="push">Places © OpenStreetMap</span></p>
      </div>
    </div>
  );
}
