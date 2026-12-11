import { useEffect } from "react";

import { AreaPrompt } from "./analysis/AreaPrompt";
import { SharedRunCard } from "./analysis/SharedRun";
import { DistrictCard } from "./ui/DistrictCard";
import { EventCard, QuakeCard } from "./hazards/QuakeCard";
import { LiveHud } from "./hazards/LiveHud";
import { StormCard } from "./hazards/StormPanel";
import { Readout } from "./ui/Readout";
import { ContextPanel } from "./analysis/ContextPanel";
import { decodeView, parseAt, parseHere } from "./app/logic";
import { decodeRun, modeForRun } from "./app/shareRun";
import { useStore } from "./app/store";
import { SwipeHandle } from "./compare/SwipeHandle";
import { GlobeViewer, getGlobe } from "./globe/GlobeViewer";
import { LayerPanel } from "./layers/LayerPanel";
import { Timeline } from "./timeline/Timeline";
import { DataSources, Intro, Notice, StoryCaption, ToolHint } from "./ui/Overlays";
import { MyPlaces } from "./ui/MyPlaces";
import { AgentPanel, SentriLauncher } from "./agent/AgentPanel";
import { PanelBoundary } from "./ui/PanelBoundary";
import { useWatchOnStart } from "./area/watch";
import { ShortcutsCard, useShortcuts } from "./ui/Shortcuts";
import { CommandPalette } from "./ui/CommandPalette";
import { applyTheme, followDevice } from "./app/theme";
import { setBusyListener } from "./news/weather";
import { TopBar } from "./ui/TopBar";
import { WhatsHere } from "./ui/WhatsHere";
import { FirstVisit } from "./ui/FirstVisit";
import { LegalPages } from "./ui/Legal";

/** Restore a shared view or analysis from the address bar. */
function restoreFromUrl() {
  const view = decodeView(window.location.search);
  const store = useStore.getState();
  const hasRun = new URLSearchParams(window.location.search).has("run");
  const at = parseAt(window.location.search);
  const query = new URLSearchParams(window.location.search);
  if ((query.has("at") && !at) || (hasRun && !decodeRun(query.get("run")))) store.set({ notice: "This link is damaged or out of date, so it could not be opened." });
  const here = parseHere(window.location.search);
  if (query.has("here") && !here) store.set({ notice: "This link is damaged or out of date, so it could not be opened." });
  if (here) {
    // The page's own layer is already on (see topics.ts); open the card at the shared point.
    store.set({ introOpen: false, whatsHere: { lat: here.lat, lon: here.lon, river: here.card === "river" } });
    void getGlobe()?.flyTo(here.lon, here.lat, 300_000, 0);
    return;
  }
  if (at) {
    useStore.getState().analyseAt(at.lon, at.lat, at.km);
    void getGlobe()?.flyTo(at.lon, at.lat, at.km * 4000, 0);
    return;
  }
  if (Object.keys(view).length === 0 && !hasRun) return;
  store.set({
    introOpen: false,
    ...(view.render ? { render: view.render } : {}),
    ...(view.dataset ? { preferredDataset: view.dataset } : {}),
  });
  if (view.year !== undefined) store.setYear(view.year);
  if (view.compareYear !== undefined && view.compareYear !== null) {
    store.setCompare({ enabled: true, year: view.compareYear });
  }
  if (view.lat !== undefined && view.lon !== undefined) {
    void getGlobe()?.flyTo(view.lon, view.lat, view.height ?? 150_000, 0);
  }
  if (view.analysis) void store.loadAnalysis(view.analysis);
  // A shared browser analysis is shown for confirmation; it never starts on its own.
  const run = decodeRun(new URLSearchParams(window.location.search).get("run"));
  if (run) store.set({ pendingRun: run, introOpen: false, mode: modeForRun(run) });
}

export function App() {
  useShortcuts();
  useEffect(() => { applyTheme(useStore.getState().theme); return followDevice(() => useStore.getState().theme); }, []);
  useEffect(() => setBusyListener((seconds) => useStore.getState().set({ notice: `The free weather service is busy; trying again in ${seconds} s.` })), []);
  useWatchOnStart();
  useEffect(() => {
    void useStore.getState().loadCatalog();
    restoreFromUrl();
  }, []);

  return (
    <main className="app">
      <h1 className="sr-only">Earthsift: satellite analysis of any place on Earth</h1>
      <p className="print-header">Earthsift · {window.location.origin}{window.location.pathname} · printed {new Date().toISOString().slice(0, 10)} · values carry their kind: observed, derived, modelled or estimated</p>
      <a className="skip" href="#timeline">Skip to timeline</a>
      <GlobeViewer />
      <div className="grid-overlay" aria-hidden="true" />
      <TopBar />
      <PanelBoundary name="layers"><LayerPanel /></PanelBoundary>
      <PanelBoundary name="analysis"><ContextPanel /></PanelBoundary>
      <SwipeHandle />
      <Intro />
      <AreaPrompt />
      <SharedRunCard />
      <DistrictCard />
      <QuakeCard />
      <EventCard />
      <StormCard />
      <LiveHud />
      <WhatsHere />
      <FirstVisit />
      <Readout />
      <StoryCaption />
      <Notice />
      <ToolHint />
      <div id="timeline"><Timeline /></div>
      <DataSources />
      <ShortcutsCard />
      <CommandPalette />
      <MyPlaces />
      <AgentPanel />
      <SentriLauncher />
      <LegalPages />
    </main>
  );
}
