/** Tropical cyclones: the list in the Live panel, and the card for the storm picked. */
import { useEffect } from "react";

import { useStore } from "../app/store";
import { KindBadge } from "../ui/KindBadge";
import { PeopleNear } from "./PeopleNear";
import { STORM_WINDOW_DAYS, STRENGTH, STRENGTH_COLOUR } from "./storms";

const NOT_A_WARNING = "GDACS repeats the regional warning centres' advisories automatically. It is not an official warning: follow your national weather service.";

export function StormsTab() {
  const storms = useStore((s) => s.storms);
  const selected = useStore((s) => s.selectedStorm);
  const select = useStore((s) => s.selectStorm);
  const load = useStore((s) => s.loadStorms);
  useEffect(() => { if (storms === null) void load(); }, [storms, load]);
  const active = (storms ?? []).filter((s) => s.current);
  return (
    <section>
      <header className="row"><h3>Tropical cyclones</h3><KindBadge kind="ESTIMATED" /></header>
      {storms === null && <p className="muted" role="status">Reading the storm list…</p>}
      {storms && (
        <p className="muted">
          {active.length ? `${active.length} active now. ` : "No tropical cyclone is active right now. "}
          Hurricanes, typhoons and cyclones of the past {STORM_WINDOW_DAYS} days; pick one to see its track and forecast cone on the globe.
        </p>
      )}
      <ul className="alerts">
        {(storms ?? []).map((s) => (
          <li key={s.id}>
            <button className={selected?.id === s.id ? "alert on" : "alert"} onClick={() => select(selected?.id === s.id ? null : s)}>
              <span className={`level level-${s.level.toLowerCase()}`}>{s.current ? "Active" : s.level === "Green" ? "Past" : `${s.level} alert`}</span>
              <strong>{s.name}</strong>
              <em>{s.category}{s.maxWindKmh ? `, up to ${s.maxWindKmh} km/h` : ""} · {s.from} to {s.to}{s.countries.length ? ` · ${s.countries.slice(0, 3).join(", ")}` : ""}</em>
            </button>
          </li>
        ))}
      </ul>
      <p className="muted">From GDACS (UN and European Commission). {NOT_A_WARNING}</p>
    </section>
  );
}

export function StormCard() {
  const storm = useStore((s) => s.selectedStorm);
  const track = useStore((s) => s.stormTrack);
  const select = useStore((s) => s.selectStorm);
  if (!storm) return null;
  const forecast = track?.segments.some((x) => x.forecast);
  const strengths = [...new Set(track?.segments.map((x) => x.strength) ?? [])];
  return (
    <section className="district-card storm-card" aria-label="Tropical cyclone">
      <div className="row">
        <p><strong>{storm.name}</strong> · {storm.current ? "active" : `${storm.from} to ${storm.to}`}</p>
        <button className="ghost" aria-label="Close" onClick={() => select(null)}>×</button>
      </div>
      <p className="muted">
        {storm.current ? "Now" : "Last advisory"}: {storm.category.toLowerCase()}{storm.maxWindKmh ? ` · peak winds about ${storm.maxWindKmh} km/h` : ""} · GDACS {storm.level.toLowerCase()} alert
        {storm.countries.length ? ` · ${storm.countries.join(", ")}` : ""}{storm.source ? ` · advisories from ${storm.source}` : ""}
      </p>
      {track === undefined && <p className="muted" role="status">Loading the track and forecast cone from GDACS (this can take half a minute)…</p>}
      {track === null && <p className="note">The track could not be loaded from GDACS. Try again in a moment.</p>}
      {track && (
        <ul className="storm-key">
          {strengths.map((k) => <li key={k}><i style={{ background: STRENGTH_COLOUR[k] ?? "#9aa8b6" }} />{STRENGTH[k] ?? k}</li>)}
          {forecast && <li><i className="dashed" />forecast path</li>}
          {track.cone && <li><i className="cone" />uncertainty cone</li>}
          {track.zones.length > 0 && <li><i className="zone" />winds of {track.zones.map((z) => z.kmh).join(", ")} km/h, latest advisory</li>}
        </ul>
      )}
      <PeopleNear lon={storm.lon} lat={storm.lat} km={100} source="GDACS" />
      <p className="muted">{NOT_A_WARNING}</p>
      <a className="button" href={storm.reportUrl} target="_blank" rel="noopener noreferrer">Full report on GDACS</a>
    </section>
  );
}

