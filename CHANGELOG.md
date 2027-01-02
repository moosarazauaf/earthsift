# Changelog

All notable changes are recorded here. Versions follow
[Semantic Versioning](https://semver.org/); each released version is a git tag.

## [Unreleased]

## [0.2.0-alpha.85] - 2027-01-02

- The land cover section of the area page can now show what the land changed into between 2017 and 2023, such as crops into built area: the largest changes, each with the change the other way as a sign of map error, the gain or loss of each class, and every pair of classes as a CSV. It counts the yearly Impact Observatory maps that UrbanEye and ForestEye already use.

## [0.2.0-alpha.84] - 2027-01-01

- The land cover section of the area page now gives the area of each class as well as its share, lists every class instead of the seven largest, writes small classes as "<1%" instead of "0%", and can be downloaded as a CSV with its source and accuracy.
- Fixed: land cover of large areas undercounted small classes, because it was counted on a coarse version of the map that keeps only the commonest class of each block. It is now counted on a finer grid. In Swat, against the full 10 m map, water was 22% too low, built-up 18% and shrubland 48%; they are now within about 2%, 2% and 8%. Sentri's answers and the comparison of two places use the same count. Areas still read at 80 m or coarser say that small classes come out too low.

## [0.2.0-alpha.83] - 2026-12-31

- The districts in the list of Pakistan's forest districts can be pressed: the map moves to the district, outlines it and opens its card. The list stays open, so districts can be compared one after another.

## [0.2.0-alpha.82] - 2026-12-30

- The tree cover loss of a district is now given as a share of the tree cover it had in 2000, as in the 5 km forest card, instead of a share of all its land and water, so the two can be compared. The tree cover of 2000 is sampled from 120 rows of the Hansen file across the district; against 960 rows it was within 1.5% in Swat, Butte County and Ariquemes. It is also in the CSV.

## [0.2.0-alpha.81] - 2026-12-29

- The district card can now count the tree cover lost in the whole district each year from 2001 to 2025, anywhere in the world: the total, the share that burned, the worst year, whether loss is speeding up, a chart and a CSV. It reads the same Global Forest Watch tiles as the map layer, one zoom level coarser than the 5 km count; totals agreed within 0.4% in Swat, Pakistan, and Ariquemes, Brazil. Very large districts are not counted whole.
- Fixed: the satellite year layer showed holes when zoomed out, because the imagery provider now refuses Landsat tiles below zoom level 8 and Sentinel-2 tiles below 9. The layer starts at those levels, and the basemap shows through before them.

## [0.2.0-alpha.80] - 2026-12-28

- The district card of a place in Pakistan now has a list, closed until opened, of the country's forest districts ranked by wood per hectare in 2024, each with its uncertainty, and shows where the district stands. Only districts where ESA's biomass maps are steady are ranked, which leaves out the irrigated and desert south. Azad Kashmir and Gilgit-Baltistan are missing, as the boundary file does not divide them.
- Where the biomass maps are flagged as unreliable, the card, the share text and the CSV no longer give a CO2 total.
- The district card scrolls when its contents are taller than the screen, as they were on a phone with the biomass open.

## [0.2.0-alpha.79] - 2026-12-25

- Fixed: ESA's 2005 biomass map has a hole over southern Pakistan, filled with zeros, and the biomass card read it as bare ground, so districts such as Rahim Yar Khan showed a clear gain in trees that did not happen. The hole is now recognised and 2005 left out there.
- The biomass card no longer calls a change a gain or a loss where the maps rise by more than 30% in a single year, faster than trees grow over such an area. It says so and that crops, wet soil or sand may be read as wood.

## [0.2.0-alpha.78] - 2026-12-24

- The district card, shown when you search a place, can now read the tree biomass of the whole district each year since 2005 from ESA's biomass maps: the mean in tonnes a hectare with its uncertainty, the CO2 held above ground, whether it changed beyond the uncertainty, a chart and a CSV. A typical district reads 1 to 2 MB; districts larger than about 400 by 400 km are not read whole.

## [0.2.0-alpha.77] - 2026-12-23

### Fixed
- North of 80° N and south of 60° S, beyond the tree cover maps of 2000, the forest card
  said the data could not be read. It now says there was almost no tree cover there,
  without asking for files that do not exist.

## [0.2.0-alpha.76] - 2026-12-22

### Added
- A Share button in the biomass section of the forest card. It sends the biomass, the CO2
  and the verdict on the change since 2005, with a link that opens the forest card at the
  same point.

## [0.2.0-alpha.75] - 2026-12-20

### Added
- **Biomass and carbon over time.** A button under the 5 km forest card reads the living
  wood around the point for 18 years (2005 to 2012 and 2015 to 2024) from ESA's Climate
  Change Initiative biomass maps, version 7, with a chart, the uncertainty band, the CO2
  held above ground and a CSV. The change since 2005 is judged by the map producers' own
  rule, so it says "too small to tell" unless it stands out from the uncertainty: a clear
  loss in the Harz, Germany (218 to 117 t/ha), too small to tell at Ariquemes, Brazil
  (50 to 45 t/ha). Nothing is downloaded until the button is pressed (up to about 10 MB).

## [0.2.0-alpha.74] - 2026-12-15

### Added
- **Tree cover in 2000.** The 5 km forest card now reads how much tree cover (canopy of 30%
  or more) stood around the point in 2000, straight from the University of Maryland's
  Global Forest Change files, and says what share of it was lost: 38% of 2,501 ha at
  Ariquemes, Brazil; under 1% of 7,733 ha in untouched Amazon forest. Where nothing was
  lost it now tells apart forest still standing from places with no trees to lose ("There
  was almost no tree cover here in 2000", in the Thar desert). The CSV records it too.
  Thirty evenly spaced rows are read instead of the whole window (about 5 requests, not 97;
  the share matched a full read within 0.1 percentage points).

### Fixed
- The trend line said "slower lately: 100% less" where loss had stopped; it now says
  "stopped lately: almost none in 2021–2025".

## [0.2.0-alpha.73] - 2026-12-14

### Added
- **Fire or clearing?** Tree cover loss can now be coloured by cause (Layers → Tree cover
  loss → Colour by → Cause): fire in orange, all other loss (clearing, logging, storms) in
  violet, from the University of Maryland's loss-from-fires map (Tyukavina et al. 2022), the
  same 30 m pixels and years as the loss.
- The 5 km forest card gives the share burned in words ("100% from fire: mostly burned" in
  the 2023 Quebec fires, "2% from fire: almost all cleared…" at Ariquemes, Brazil), draws the
  burned part of each year's bar in orange, and adds the burned hectares to its CSV.
- The Forest watch country table shows each country's fire share of the last five years
  (Russia 78%, Canada 79%, Brazil 27%, Indonesia 5%), from the wildfire driver of Sims et
  al. 2025 via Our World in Data; `make-forest-watch.py --countries-only` refreshes it.

## [0.2.0-alpha.72] - 2026-12-13

### Added
- **Forest watch.** With the tree cover loss layer on, the Layers panel ranks every country
  (196) and every district of Pakistan (57 with loss) by tree cover lost in the last five
  years, with the change on the five years before (for example Canada ↑ 1.7×, Indonesia
  ↓ 34%, Swat ↑ 4.9×). Red dots on the globe grow with the loss; a row or a dot flies there
  and gives the figures. Countries are Global Forest Watch's own totals for 2001–2024, via
  Our World in Data (CC BY 4.0). Districts are counted by Earthsift from the same tiles as the
  map for 2001–2025 (`frontend/scripts/make-forest-watch.py`); they run at least 8% above Global
  Forest Watch's national figure, which is said in the app. GAUL has no districts for
  Gilgit-Baltistan or Azad Kashmir, so those forests are not in the district table.

## [0.2.0-alpha.71] - 2026-12-12

### Added
- **Forest loss here.** With the tree cover loss layer on, a click on any place adds a card: the
  hectares of tree cover lost within 5 km in each year from 2001 to 2025, a bar chart coloured
  like the layer, the worst year, whether loss has sped up or slowed down lately, and Share and
  CSV buttons. Earthsift counts the Global Forest Watch tiles itself at about 19 m; an
  independent recount at twice the resolution agreed within 0.1% (Ariquemes, Brazil: 955 ha,
  worst year 2004). Shared links open the card on `/deforestation-map/`.

## [0.2.0-alpha.70] - 2026-12-11

### Added
- **Tree cover loss layer.** Layers → "Tree cover loss since 2001" shows every 30 m pixel of
  tree cover lost from 2001 to 2025 (Hansen et al., University of Maryland, via Global Forest
  Watch), coloured by year from pale yellow to deep red. Show all years, the last 10 or 5
  years, or 2025 alone. Global Forest Watch serves the tiles as data (year in blue, share of
  loss in red); Earthsift colours them in the browser. Also in the command palette and to
  Sentri ("show tree cover loss").
- New page `/deforestation-map/` that opens with the layer on.

## [0.2.0-alpha.69] - 2026-12-11

### Added
- **Share any place card.** The river, fog, cold and heat, air and wind cards have a **Share**
  button: on a phone it opens the share sheet (WhatsApp, SMS, mail), on a computer it copies a
  one-line summary (for example "Sukkur District, Pakistan: river flow 1,749 m³/s today, usual
  for the time of year") and a link. The link opens the same card at the same place, on the
  page for that layer (`/river-flow-forecast/?here=27.68,68.85&card=river`), so its preview in
  a chat app carries that page's title and description.

### Fixed
- The first-visit tips no longer cover a place card, so someone opening a shared card sees it
  straight away.

## [0.2.0-alpha.68] - 2026-12-10

### Added
- **Cold and heat: feels like now.** Press T, or switch on **Cold and heat, feels like now** in
  Layers (or Ctrl K, "cold wave", "heat index"): the globe marks the cities feeling 0 °C or colder
  and 32 °C or hotter, and the panel lists the five coldest and hottest. Click any place for the
  feels-like temperature now (wind chill and humidity added to the air temperature), what to do
  about it, a 7-day hourly chart, each day's coldest and hottest hour, and the hours as CSV. Heat
  bands follow the US Weather Service's heat index, cold bands Environment Canada's wind chill.
- **Severe cold warnings in My places and the area overview** when it will feel like −10 °C or
  colder, with a reminder never to heat a closed room with a gas heater or charcoal.
- **A cold wave and heat index page** (`/cold-wave-heat-index-map/`) for people searching for
  how cold or hot it feels.

## [0.2.0-alpha.67] - 2026-12-08

### Added
- **Rivers now: a river watch layer.** 61 large rivers on the globe, 14 of them points on the
  Indus and its tributaries, each coloured by how it runs today against its usual flow for the
  week since 1997, and red or orange when the 30-day GloFAS forecast reaches its typical yearly
  flood peak. The Layers panel lists the rivers running high; click one, there or on the globe,
  for its flow card. Turn it on in Layers, with Ctrl K ("river"), or by asking Sentri.
- **A river flow forecast page** (`/river-flow-forecast/`) for people searching for river levels
  and flood forecasts, with answers to common questions.
- `frontend/scripts/make-rivers.ts` rebuilds the river list and each river's usual flow; it
  resumes after the flood service's rate limits or a dropped connection.

## [0.2.0-alpha.66] - 2026-12-07

### Added
- **Fog and visibility.** Press F, or switch on **Fog and visibility now** in Layers (or Ctrl K,
  "fog"): the globe marks the cities in fog or mist now, and the panel lists the foggiest. Click
  any place for its visibility now on the India Meteorological Department's fog scale, advice for
  drivers, an hourly chart for 3 days, each foggy spell with when it starts, lifts and how thick it
  gets, and the hours as CSV. Modelled visibility through Open-Meteo.
- **Dense fog warnings in My places** for the next two days.
- **A fog map page** (`/fog-map/`) for people searching for fog and visibility.
- **River warnings in My places.** A saved place now warns when the nearest large river is
  forecast to reach its typical yearly peak within 30 days.

## [0.2.0-alpha.65] - 2026-12-06

### Added
- **River flow at any place.** Click near a river and choose **River flow**: Earthsift finds
  the largest river within about 10 km and shows its flow today against the usual range for
  that week of the year (since 1997), the 30-day forecast with the spread of forecast runs,
  whether the forecast reaches the river's typical yearly peak, the highest flow on record,
  and the numbers as CSV. From the GloFAS flood model through Open-Meteo (about 5 km):
  modelled flow, not a gauge reading or a flood warning.

## [0.2.0-alpha.64] - 2026-12-05

### Fixed
- **Air quality and wind together no longer fail.** With air quality on, switching on the
  wind map within the same minute was refused by the free weather service (about 600 places
  a minute; the air ranking reads 476 and the wind map 504). Earthsift now says it is
  waiting, retries once when the allowance resets, and loads the layer.

### Changed
- Updated CesiumJS to 1.148.1, Vite to 8.4.1 and the React plugin to 6.3.1.

## [0.2.0-alpha.63] - 2026-12-05

### Changed
- **A clean interface in a light and a dark theme.** Soft rounded cards, hairlines and
  quiet shadows, one blue accent, plain labels in the text face, key caps for shortcuts.
  It follows the device's setting; the sun and moon button in the top bar, or the command
  palette, switches it, and the choice is remembered. Set before the page draws, so it
  never flashes the wrong theme.
- The command palette has a search icon, an icon for each kind of result, key caps and a
  quieter footer; switching a layer from it confirms with a small toast.
- Messages appear as a toast at the bottom, green for done and red for a failure.
- Every screen passed a contrast check (4.5:1) in both themes.

## [0.2.0-alpha.62] - 2026-12-04

### Added
- **Command palette (Ctrl K or ⌘ K, or the Ctrl K button in the search box).** One box
  for everything: places, saved places, live feeds, every map layer with its state,
  all nine analyses, tools and shortcuts; anything else goes to Sentri as a question.
  Words people use find things ("smog" finds air quality, "hurricane" the storm tracker).
- **Briefing for saved places.** My places shows each place's temperature, wind and air
  now and any warning for the week ahead, beside the hazards already found nearby.

## [0.2.0-alpha.61] - 2026-12-04

### Added
- **Air quality and smog near me.** With the air layer on, a click shows the US AQI
  and PM2.5 now (against the WHO daily guideline) and what the EPA advises, a 5-day
  hourly chart, each day's peak and cleanest daytime hour, the cleanest hours of the
  next day, and the hours as CSV. CAMS through Open-Meteo, about 40 km.
- The Layers panel ranks all 476 cities by today's air, worst first.

### Changed
- The air quality page answers what people search for ("air quality near me", AQI,
  smog, PM2.5 and the WHO limit, why Lahore and Delhi choke in winter).
- A "What's here?" card that outgrows the screen now scrolls.

## [0.2.0-alpha.60] - 2026-12-03

### Added
- **Hurricane, typhoon and cyclone tracker.** Every tropical cyclone of the past 30
  days from GDACS, active storms first: a Storms tab in Live, storm markers on the
  globe, and for the storm picked its track coloured by strength, the forecast path,
  the uncertainty cone, the 60, 90 and 120 km/h wind zones, its timed positions, and
  the people within 100 km. A "Cyclones" switch in the Live console.
- A search page for it, /storm-tracker/, with answers to common questions.

### Fixed
- New lines and shapes on the globe could stay invisible until the camera moved.

## [0.2.0-alpha.59] - 2026-12-02

### Fixed
- The opening card no longer overlaps the Layers panel on wide screens: while it is
  open, side panels and the Sentri button wait behind it and return as they were.
- The opening card's stray horizontal scrollbar.

## [0.2.0-alpha.58] - 2026-12-02

### Added
- **Wind at any place**: with the wind layer on, a click shows the wind now (speed,
  gusts, direction, Beaufort scale), a 7-day hourly chart, a wind rose, and the hours
  as CSV. Open-Meteo's best model for the spot.
- **World wind data**: the Layers panel downloads the current global wind grid
  (504 points) as CSV.

### Changed
- The wind map page answers what people search for ("world wind map", "real-time
  3D wind", "world wind data"), with a question-and-answer section, FAQ structured
  data and a plain account of what the data is and is not.

## [0.2.0-alpha.57] - 2026-12-01

### Changed
- **Honest risk ratings.** The middle flood and hill-torrent rating is now "Worth
  checking" instead of "Some", and each rating shows how it did when tested: in the
  card, the shared text, the printed report and Sentri's answer, with a link to the method.
- A Low hill-torrent rating now says it is not a sign of safety: 20 of 83 areas so
  rated flooded in 2022 anyway.
- The hill-torrent rating no longer decides which of two places is called safer.
- A test fails if the counts shown differ from the saved results.

## [0.2.0-alpha.56] - 2026-12-01

### Fixed
- **Map icons keep their character at every zoom.** Zoomed out they had all become
  the same ring; each now keeps its symbol, and its outline shows the family: disc for
  ground, pentagon for fire and heat, square for water, hexagon for air, diamond for alerts.
- Icons are 21 px from 2,000 km out (18 px at the least) and still at most 34 px.
- Strong earthquakes are drawn over weak ones.

## [0.2.0-alpha.55] - 2026-12-01

### Fixed
- Clicking a NASA event marker opens its card instead of "What's here", and a new
  card replaces the old one.
- People counts retry and fall back to the same file on its storage origin when the
  connection drops, and reuse the area's cells: the rise count took 219 s, now about 1 s
  once the area's people have been counted.
- The printed report waits up to two minutes for its readings and leaves out buttons.
- Phones: the timeline shrinks while a panel is open, panels are opaque, and Sentri no
  longer covers the opening screen.
- Live console: readable switched-off feeds, no endless "…" on Satellites.
- Wrapped button rows, stretched labels, mismatched corners, doubled legal titles.

### Changed
- Dependencies updated within their ranges; NASA EONET added to the privacy and terms pages.

## [0.2.0-alpha.54] - 2026-11-23

### Added
- **Live console on the map**: a UTC clock and one switch per feed, each with its
  live count (earthquakes, NASA natural events, alerts, news, satellites).
- **NASA EONET natural events** active in the past 30 days, with a card for each.

### Changed
- **Live now opens full**: earthquakes are on by default and reach down to M2.5.
  Shocks below M4.5 are drawn on the map only, so they never confirm a news story
  or trigger a watched place.
- **Instrument-console look**, inspired by God's Eye View: near-black surfaces,
  hairlines, one signal-cyan accent, JetBrains Mono for labels and readings.

## [0.2.0-alpha.53] - 2026-11-23

### Changed
- **The interface is now a plain scientific dashboard**: slate surfaces, one blue
  accent, flat panels, underlined tabs and a table-like risk check.
- **New logo and a redrawn Sentri** in a dusk palette, which is now used only by
  them and the map markers. App icons and the favicon use the new logo.
- Side-panel hazard icons are plain line drawings in each hazard's colour.
- Map markers keep their neon rim when zoomed out.

## [0.2.0-alpha.52] - 2026-11-22

### Changed
- **One design system across the app** (`src/design.css`): dark glass lit by a dusk
  neon, matching the map markers, with one shape each for buttons, tabs, inputs,
  chips and cards, on a Fibonacci scale.
- **Panel hazard icons now match the map**: same glyphs, glass disc and neon rim.
- Emoji and text symbols replaced by one drawn icon set (`ui/Icon.tsx`).

### Fixed
- Overview tab names are no longer cut off.
- The phone top bar no longer lets its second row sit over the map.

## [0.2.0-alpha.51] - 2026-11-22

### Changed
- **New map icons** in an open-world game style: white glyphs on dark glass with
  a neon rim, and diamonds for official alerts. Far out they become clean
  coloured blips.
- **Icons follow the zoom** on a golden-ratio scale: 13 px at globe view, 21 px at
  2,000 km and a hard cap of 34 px from 200 km in.

### Fixed
- Markers on the far side of the Earth no longer show through the globe.
- Overlapping markers now fan out; the old visibility check prevented it.

## [0.2.0-alpha.50] - 2026-11-22

### Fixed
- Damaged shared links now say so instead of being silently ignored.
- The rain map skips times NASA lists before their tiles are ready.
- The Summary tab label fits on phones.
- The hill-torrent source note reports the 94-square test, not the old 14 towns.
- Updated `dompurify` to clear a low-severity advisory.

## [0.2.0-alpha.49] - 2026-11-21

### Tested and rejected
- A wider hill-torrent rule (hills within 100 km). On 60 new random squares it
  caught no extra flood and added a false alarm, so the app keeps today's rule
  ([docs/VALIDATION.md](docs/VALIDATION.md), sprint 4).

### Changed
- The published accuracy now pools both random draws (94 Pakistan squares):
  recall 88%, precision 81%, specificity 93%, with 95% intervals. Today's torrent
  rating is reported as weak: 4 of the 11 squares it flagged flooded.

## [0.2.0-alpha.48] - 2026-11-21

### Fixed
- **Place search could pick the wrong place.** "Mehar, Pakistan" chose a village
  in Khairpur instead of Mehar in Dadu. A taluka or district now beats a village
  of the same name, in the search box, Sentri, comparisons and analysis requests.
- Replies name the district when another place shares the name, for example
  "Mehar Taluka, Dadu District".

### Corrected
- [docs/VALIDATION.md](docs/VALIDATION.md): sprints 1 and 2 scored the wrong
  Mehar. At Mehar Taluka the Flooding rating is High, so 7 of 8 flooded towns
  rate High rather than 6 of 8, and the claim built on the old reading is
  withdrawn.

## [0.2.0-alpha.47] - 2026-11-20

### Added
- **Accuracy test on 60 random squares** ([docs/VALIDATION.md](docs/VALIDATION.md),
  sprint 3): the Flooding rating against Earthsift's own Sentinel-1 map of the
  2022 floods. Pakistan squares: recall 82% (9 of 11), precision 90% (9 of 10),
  specificity 97% (33 of 34), with 95% intervals. Every square rated High
  flooded. The worst miss is a hill-torrent flood in Nasirabad rated Low.
- The study's scripts and raw results in `docs/validation/`, so anyone can
  draw the same squares and score them again.

## [0.2.0-alpha.46] - 2026-11-19

### Added
- **Hill torrents** in the risk check: flat ground with land rising 800 m or
  more within 50 km, where heavy rain in the hills can flood a plain that
  rivers never reached (Rajanpur, 2022). Rated at most "Some": the rule was
  set on 14 towns ([docs/VALIDATION.md](docs/VALIDATION.md)).
- Sentri's risk check shows its measurements: flat share, the rise within
  50 km and the centre point's water history.

### Rejected after testing
- Rating the centre point instead of the square (every town's centre read 0%,
  flooded or not), and flat ground on its own (Faisalabad is the flattest
  town and did not flood).

## [0.2.0-alpha.45] - 2026-11-19

### Changed
- **If the river rises** starts the water from the river: the median height
  of ground that JRC Global Surface Water saw as water in at least half of all
  views. Areas with no river fall back to their lowest ground, and the result
  says which was used.

### Added
- **First visit guide**: three steps a newcomer cannot guess (click any
  place; places open in tabs; ask anything), shown once.
- **Validation of the risk check** against the 2022 Pakistan floods
  ([docs/VALIDATION.md](docs/VALIDATION.md)): 8 of 8 flooded towns flagged,
  5 of 6 dry towns rated Low.

## [0.2.0-alpha.44] - 2026-11-19

A redesign after a review against desktop GIS conventions.

### Added
- **Click to identify**: clicking empty ground opens "What's here?" with the
  place name, its height and how often it has been under water since 1984,
  and the next steps: overview, land and terrain, weather and field work,
  compare.
- **Compare with another place** button in the overview's Summary.

### Changed
- The **area overview is in tabs**: Summary, Land, People, Weather, Analyse.
  A tab loads when first opened, so an overview starts faster and makes far
  fewer requests at once; Print report loads every tab first.
- **One search box**: a question or request typed in the top search goes to
  Sentri; a place name is searched as before.
- Sentri opens the tab that matches its answer (risk check on Summary, flood
  scenario on Land, field work on Weather).
- The risk check's sources fold into "Sources and limits".

### Removed
- The "Analyse here" button in the top bar: clicking the globe does it now
  (the A key still works).

## [0.2.0-alpha.43] - 2026-11-17

### Added
- **Compare two places** (ask Sentri "compare Lahore and Islamabad", or
  "Sukkur vs Murree"): flooding since 1984, landslide-prone slopes, the next
  7 days, people, land cover, rain, the hottest month and solar power side by
  side, with a plain verdict and a chart. For choosing where to buy, build
  or settle.
- **People in a flood scenario**: "If the river rises" now counts the people
  living on the ground that floods (GHS-POP 2020). Nowshera, 10 km, +3 m:
  about 3,240 people.

### Fixed
- **People counts failed everywhere** ("Error fetching data."): the GHS-POP
  2020 file moved one folder up on Source Cooperative.

## [0.2.0-alpha.42] - 2026-11-16

### Added
- **If the river rises** 1, 2 or 5 m (Terrain section of the area overview,
  or ask Sentri): water spreads from the area's lowest ground to connected
  ground below the risen level, drawn in blue with its share and hectares.
  Low ground cut off by higher ground stays dry. A preparedness scenario,
  not a forecast.
- **Field work, next 48 hours**: the hours too hot for heavy outdoor work
  (wet-bulb temperature, rules of thumb 27 °C and 30 °C) and the daylight
  windows to spray crops (wind 3 to 15 km/h, dry for three hours, 30 °C or
  less), from Open-Meteo's hourly forecast. Also from Sentri ("when can I
  spray in Okara?").

## [0.2.0-alpha.41] - 2026-11-15

### Added
- **Share an area overview**: a link (`?at=lon,lat,km`) opens the overview
  at that place. "Share this risk check" sends the flooding, landslide and
  week-ahead verdicts as text with the link, through the phone's share
  sheet (WhatsApp, SMS) or the clipboard on a desktop.
- **Jump bar** on the area overview: one tap to any of its 13 sections.

### Changed
- On touch screens, links, segment buttons and chips get a finger-sized
  target of about 40 px.

## [0.2.0-alpha.40] - 2026-11-14

A second user walkthrough. Sentri's model now answers every prompt itself.

### Fixed
- "Has Sukkur flooded before?" runs the risk check; the model had planned
  a 2024 radar flood map instead.
- Official figures: the World Bank's CDN served a cached copy without the
  CORS header, so browsers refused it and the country facts were missing.
- Network errors name what failed ("The population grid could not be
  reached"), not always "Satellite imagery".
- Risk check wording for dry ground ("Water covers 0% of the area most of
  the time" is gone).

## [0.2.0-alpha.39] - 2026-11-13

A user walkthrough of the live site: every opening card, Sentri prompt,
analysis, layer, Live tab, topic page and shortcut, on desktop and phone.

### Fixed
- **Sentri's model never answered** since the GIS tools: the app sent 15
  tools and the proxy refused more than 8 (HTTP 400), so every reply came
  from the built-in reader. Requests now carry the 8 tools that fit the
  message; the proxy accepts 24 once redeployed.
- The free model sometimes answered "Sorry, I did not catch that." to
  requests the rules understand ("buffer 2 km"); those now run. A network
  failure no longer shows the browser's raw "Failed to fetch".
- Built-in reader: "show wind", "show earthquakes" and "turn off clouds"
  switch layers instead of flying to a place named Wind.
- Wind layer hit Open-Meteo's free limit (HTTP 429) when switched on twice,
  which also broke the area forecast; the field is kept for 15 minutes.
- Live news: a story is labelled by what most of its headlines are about
  (eleven forest-fire headlines read as Flood).
- Agency alerts: empty entries in GDACS place lists are dropped
  ("Drought in Aruba, , Brazil").
- Charts: at most one decimal, "<0.1" for slivers (was "0.00107").
- Official figures: a UN API that does not answer says so, instead of
  reporting that the district has no record.
- Terrain and water-history tiles get one retry, so one timed-out tile no
  longer empties the terrain, slope map and risk check.

## [0.2.0-alpha.38] - 2026-11-11

### Added
- **Risk check** for anyone deciding whether to build, buy, farm or stay
  somewhere. At the top of every area overview, and from Sentri ("Is
  Nowshera safe?", "flood risk of Charsadda"), it rates in one word each:
  flooding (share of ground under water only some of the time since 1984,
  JRC Global Surface Water), landslides (share steeper than 15 degrees) and
  the next 7 days (forecast warnings). Each part is read on its own, so one
  slow source does not hold up the others. The first opening card now asks
  "Is this land safe to build on or buy?".
- **Nearest higher ground** for flood-prone places: the closest spot at least
  10 m above the centre (a whole 3 x 3 block of the height data, so a single
  building or tree is not taken for a hill), drawn on the map as a line with
  its distance and elevation profile. Nowshera: 1.5 km north, 15 m higher.

### Fixed
- The top-bar logo still read EARTHPULSE after the rename.

## [0.2.0-alpha.37] - 2026-11-10

### Changed
- **Renamed to Earthsift (formerly EarthPulse).** Other sites already rank
  for "EarthPulse". The app now lives at moosarazauaf.github.io/earthsift/ and
  github.com/moosarazauaf/earthsift; the old /earthpulse/ address and its
  topic pages forward to the new ones. Saved places, recent searches and Sentri
  history are kept (their storage keys did not change).
- **Problem-first opening screen.** It asks "What do you need to know about a
  place?" and offers eight common questions (is this land flooded, who is
  affected, is the coming week safe, how much carbon, how has it changed,
  maps for a report, buffer and terrain). Each opens Sentri with the question
  ready, or a typed question goes straight to Sentri.

### Added
- **GIS tools, also through Sentri:** measure area and perimeter, buffer an
  area by a distance, hillshade, slope and aspect maps on the globe (with a
  slope-class chart), and export the area as GeoJSON or KML. Short prompts
  work, for example "buffer 3 km", "slope map of Murree", "export kml".

## [0.2.0-alpha.36] - 2026-11-06

### Added
- **Time-lapse videos** (Layers panel, Save time-lapse video; or ask Sentri):
  the year layer steps through up to 21 evenly spread years (Landsat from
  1985, Sentinel-2 from 2017), each frame taken only once that year's
  mosaic has arrived and its tiles have loaded, stamped with the year, title
  and source, and recorded with the browser's MediaRecorder (MP4 where
  supported, else WebM). Recording pauses while each year loads, so the video
  has no waiting. Dubai, Sentinel-2, 2017 to 2025: 9 frames, 7.5 s, about 3
  minutes to record.

### Fixed
- Waiting for a complete view now waits for the new year's layer to arrive,
  for frames to be drawn and for Cesium to report its tiles loaded, and
  accepts a nearly complete view that has stopped changing.

## [0.2.0-alpha.35] - 2026-11-06

### Added
- **Hazard markers as pixel badges** on the globe: news stories by hazard
  (bigger with more outlets), earthquakes (bigger with magnitude) and GDACS
  alerts (border and corner flag in the alert level's colour).
- **Hover names**: resting the pointer on a marker shows what it is, with a
  hand cursor, without clicking.
- **Overlapping markers fan out** in a ring at the current zoom and settle back
  when zoomed in; only markers on screen and on the near side count.
- **Sentri**: "how many people live here" (GHS-POP 2020) and "make a map of
  this view" (the print-layout map). Lahore, central 100 km2: about 2.73
  million people, 27,370 per km2.

## [0.2.0-alpha.34] - 2026-11-06

### Added
- **Soil carbon** in the carbon stock: organic carbon in the top 30 cm from
  SoilGrids 2.0 (ISRIC, 250 m), with its 5% to 95% range, read from ISRIC's
  coverage service for the area. Layyah (20 km square): 827,188 t, 21.9 t
  C/ha, 192,000 t to 1.83 million t; identical to an independent rasterio
  sum.
- **Uncertainty** for plant carbon from the uncertainty layers published with
  Harmonized Global Biomass: the cautious range adds pixel errors (Layyah
  +/- 15,885 t; rasterio 15,743 t), with the range if errors were
  independent beside it, counting each 300 m map pixel once.
- **Publication figures**: every chart (change and backscatter histograms,
  index and water series, climate, elevation profile, and Sentri's carbon and
  land cover charts) saves as SVG or 300 dpi PNG at 160 mm, in a print style
  with title and data source. Sentri's carbon chart has error bars.
- **Publication maps**: Save map image (I) now makes a print layout: white
  page, title, the view at twice screen resolution inside a neat line, latitude
  and longitude ticks, a segmented scale bar, north arrow, legend and credits.

## [0.2.0-alpha.33] - 2026-11-06

### Added
- **Land use and land cover** through Sentri: hectares and share of each
  ESA WorldCover 2021 class for any area, shown on the map and in the
  overview. Layyah (20 km square): cropland 81%, trees 5%, built-up 5%.
- **Carbon stock**: carbon in living plants, above and below ground, and
  its CO2 equivalent, from the Harmonized Global Biomass map (Spawn et al.
  2020, 2010, 300 m) read in the browser. Layyah: 95,331 t C, 2.5 t C/ha;
  an independent rasterio sum of the same square gives 94,892 t (0.5%
  apart). Biomass only; soil carbon is not included.
- Sentri remembers the chat's context: each message tells the model the
  open area, screen, waiting plan and layers, so "there" and "the same
  place" work; history is trimmed by whole turns.
- The chat is kept in this browser and survives a reload; the bin button
  clears it. Suggested next steps appear as chips after an answer.

## [0.2.0-alpha.32] - 2026-11-06

### Added
- **Sentri**, the assistant's new face: an original pixel-art satellite
  (solar panels, radar dish, antenna light) drawn as crisp SVG squares in
  the earth palette. It bobs and blinks when idle, flaps its panels and
  sends radar waves while working, hops when an answer lands, and raises a
  "!" when a check finds a problem. Motion is stepped for a pixel feel and
  stops for visitors who ask for reduced motion.
- A redesigned chat: Sentri and a live status in the header, avatars on
  replies, example questions as chips, the runnable list folded away, a
  pixel typing indicator, and an "Ask Sentri" button in the corner.

### Fixed
- Long code in check results no longer makes the chat scroll sideways.

## [0.2.0-alpha.31] - 2026-11-05

### Changed
- The assistant is live, through the EarthPulse proxy on Cloudflare.
- Its replies are now written by code from what the tools actually did and
  found; the model only chooses the tools, and its own words are used only
  when it calls none. One model request per message instead of two or three.

### Fixed
- On the live site the model reported a planned flood map as already
  "generated", and invented a forecast for Multan ("air quality is
  moderate") while the overview it had opened showed unhealthy air (US AQI
  221). Both came from letting the model write about results it never saw.
- An exact flood window no longer carries the "No date given" note of the
  default window.

## [0.2.0-alpha.30] - 2026-11-05

### Added
- **Assistant** (Analyse, Ask the assistant): plain-language requests
  become analyses, area overviews or map layers. A free NVIDIA Nemotron
  model on OpenRouter chooses the tool; the app's own code builds the plan,
  so dates, windows and numbers never come from the model. Its arguments
  are range-checked before use. Without the proxy, a built-in reader
  handles the same requests.
- **Sentinel-1 plan checks** on the real archive before anything is
  downloaded: mixed relative orbits and directions (with each orbit's
  coverage), passes combined in the flood window, long flood windows, a
  single baseline pass and long gaps. Layyah, August 2022: orbits 5, 71 and
  173 found, orbit 5 used.
- **Earth Engine script checker**: paste a Sentinel-1 flood script to have
  it checked, in the browser, for a missing relative-orbit filter, mixed
  orbit numbers, .mosaic() and long composites, a mean or median over the
  flood period, a logarithm on data already in dB, and missing mode,
  polarisation, speckle and before-after steps.
- **agent-proxy/**: a Cloudflare Worker that holds the OpenRouter key,
  answers only the EarthPulse origins, forwards to free models only and
  limits each visitor to 20 requests a minute. Deploy steps in
  docs/DEPLOY.md.

### Fixed
- The flood engine's orbit choice is now one shared function, so the checks
  and the run always agree.

## [0.2.0-alpha.29] - 2026-11-04

### Added
- **Water since 1984** in the area overview: the share of the area that has
  been under water at least once, most of the time, or only sometimes, read
  from JRC Global Surface Water; floodplain ground is flagged before
  building or buying. Also a map layer in the Layers panel.
- **Solar power**: kWh a year per kW of panels from ten years of ERA5
  sunshine, by month, with the weakest month to size batteries for.
- **Cleanest air hours**: in the 7-day outlook, the cleanest 3 waking hours
  of the next day and the worst hour when the air is poor, or a plain
  statement when there is no clean window.

## [0.2.0-alpha.28] - 2026-11-04

### Added
- **Next 7 days** in the area overview: warnings when the forecast crosses
  heavy rain (50 mm a day), dangerous heat (feels like 39 °C), frost, gales
  (62 km/h) or unhealthy air (US AQI 150), a day-by-day table, and the
  week's rain against FAO reference evaporation, for planning irrigation.
- **Cloud forecast at each satellite pass**: whether the next Landsat or
  Sentinel-2 image is likely to be clear, within 7 days; Sentinel-1 radar
  marked as seeing through cloud.
- **Save map image** (I): the view as a PNG with title, scale bar, north
  arrow, legend and data credits, ready for a report.

### Fixed
- "in 1 days" in the satellite passes.

## [0.2.0-alpha.27] - 2026-11-03

### Added
- **Earth today, from NASA** (Layers panel): vegetation (MODIS NDVI, 8-day),
  soil moisture (SMAP Level 4), smoke and dust (MODIS aerosol optical depth)
  and ozone (OMPS total column), alongside sea temperature, one at a time,
  each with a legend sampled from NASA's colour map.
- **A page per map** for search engines: /wind-map/, /soil-moisture-map/,
  /earthquake-map/ and eleven more, each with its own title, description and
  text, opening the app with that layer on; all listed in sitemap.xml.

### Changed
- Sea surface temperature moved into Earth today.

## [0.2.0-alpha.26] - 2026-11-03

### Added
- **Surface wind now** (B): particles drifting with the 10 m wind from
  Open-Meteo's forecast models on a 10° grid between 60° S and 70° N,
  coloured by speed.
- **Sea surface temperature**: the latest daily NASA JPL MUR analysis
  through NASA GIBS, with a 0 to 32 °C legend.
- **Replay the week** of earthquakes (Live, Map layers): the past seven days
  of M4.5+ events appear on the globe in the order they struck, over about
  15 seconds.

## [0.2.0-alpha.25] - 2026-11-02

### Added
- **Elevation profile** along the measuring line (D): a cross-section of
  ground height from AWS Terrain Tiles, with lowest and highest point and
  total climb and descent. Islamabad to Murree: 518 m to 2,093 m over
  40.3 km.

## [0.2.0-alpha.24] - 2026-11-02

### Added
- **Views** (V): night vision, a thermal look and mono as filters over the
  globe, by brightness only and labelled as not a measurement.
- **Readout**: UTC time, the latitude and longitude under the pointer, and
  camera height.

## [0.2.0-alpha.23] - 2026-11-01

### Added
- **Satellites, live** (G): Landsat 8 and 9, Sentinel-2A, 2B and 2C and
  Sentinel-1A and 1C at their true height with the next 90 minutes of
  orbit, from CelesTrak elements propagated in the browser (satellite.js).
- **Next satellite passes** in the area overview: when each satellite next
  has the area inside its swath, in daylight for the optical ones. Lahore:
  Sentinel-2 at about 10:47 local solar time, Landsat at about 10:33.
- **Day and night now**: real-time night shading, off by default.

## [0.2.0-alpha.22] - 2026-11-01

### Added
- Earthquakes in Live can be clicked: magnitude, place, depth, age, the
  USGS PAGER damage estimate, tsunami flag, people within 100 km and a link
  to the USGS event page.

### Changed
- Golden-ratio proportions (Fibonacci sizes), Inter with tabular figures,
  and an earth-tone palette across the page and the globe.

### Fixed
- On phones the timeline pushed the page wider than the screen and the
  footer links fell below it; the opening card now fits with the globe in
  view.

## [0.2.0-alpha.21] - 2026-10-28

### Added
- **People affected** in flood and fire results: how many people live on
  the land mapped as newly flooded or burned, out of everyone in the area
  (GHS-POP 2020 sampled against the result's own map). Layyah, August 2022:
  about 6,170 people on newly flooded land.
- **People near an alert** in Live: how many live within 100 km of an
  earthquake or cyclone alert (50 km for other kinds). Cyclone Arnab:
  about 11.2 million.
- Visit counting with Umami Cloud (cookie-free, Do Not Track respected,
  live site only), switched on by setting the repository variable
  `UMAMI_WEBSITE_ID`. The privacy and cookie pages describe it only when
  it is on.

## [0.2.0-alpha.20] - 2026-10-26

### Added
- **People in the area**: GHS-POP 2020 (JRC, about 90 m) read from a public
  COG, summed inside the area's outline. Leiah district: 1.88 million in
  2020, against census counts of 1.82 million (2017) and 2.10 million (2023).
- **Official figures** in the area overview: World Bank country statistics
  and the area's share of the national population; IPC Phase 3+ food
  insecurity and WFP rainfall anomalies from UN OCHA's Humanitarian API where
  the UN tracks the district; and a stated cross-check between the GHS-POP
  count and the population the IPC analysis implies.

### Fixed
- Cloud and rain animations stuttered: clouds re-uploaded whole images at
  every step (now one atlas texture), and rain switched frames instantly
  (now an eased cross-fade every frame).

## [0.2.0-alpha.19] - 2026-10-26

### Added
- **Population density layer**: NASA SEDAC Gridded Population of the World
  v4 (2020, about 1 km) through NASA GIBS, under the place names, with a
  legend in people per km² taken from GIBS's own colour map.

## [0.2.0-alpha.18] - 2026-10-26

### Added
- **District outlines.** Picking a search result outlines the district
  around it, from FAO GAUL 2024 second-level units (CC BY 4.0), simplified
  to about 500 m and served with the site, one file per country. The card
  offers to analyse the whole district or download its outline as GeoJSON.
  The district is found by position, so spelling differences do not matter,
  and the searched country's file is tried first.

### Changed
- Flying to an area now leaves room for the open side panels and the
  district card, so the area is not hidden behind them.

## [0.2.0-alpha.17] - 2026-10-25

### Added
- **Clouds** (K): the EUMETSAT world cloud map (Meteosat, GOES and
  Himawari infrared, every 3 hours) on a shell above the globe, looping
  through the past 24 hours and fading as the camera comes down to an area.
- **Rain and snow** (W): NASA GPM IMERG rate for the last 3 published half
  hours, looped under the place names.
- **Air quality at 476 cities** (Q): US AQI from CAMS through Open-Meteo,
  a dot per city in its band colour, the five worst listed in the Layers
  panel.
- Choosing an area picks Sentinel-2 (10 m) for areas up to 40 km across
  and Landsat (30 m) for larger ones, and a label shows while imagery loads.
- Privacy, Cookies and Terms pages, linked from the footer and from
  `?legal=privacy|cookies|terms`.

### Fixed
- An earlier version of the globe layers requested tiles that could not
  load (OpenWeatherMap URLs with no key, CIRA tiles without CORS) on every
  page load; it was replaced by the keyless sources above.
- Day-and-night shading, switched on by that version, darkened the imagery
  being analysed; it is off again.

## [0.2.0-alpha.16] - 2026-10-24

### Added
- **Ask in plain words.** A request typed in the search box ("floods in
  Layyah in August 2022", "how much has Lake Urmia shrunk since 2000", "is
  Lahore growing?") becomes an analysis: the kind, the place (geocoded, the
  area sized to the place up to 50 km), the years, months and season. The
  confirmation card shows what will run and every assumption made; a
  request that cannot be met gets a reason instead of a guess. It works by
  rules in the browser, not a language model, so it needs no server or key.
  A plain place name still searches as before.

## [0.2.0-alpha.15] - 2026-10-23

### Added
- **Air quality in the area overview.** US AQI with its EPA band, PM2.5,
  PM10, NO₂ and ozone from the CAMS model through Open-Meteo, and how many
  of the past seven days averaged above the WHO PM2.5 guideline.
- **Methods text.** Every result can copy a methods paragraph and a
  reference list written from its record, ready for a paper or report.
- Search and sharing: keyword-led title and description, canonical URL,
  Open Graph and Twitter card with a preview image, schema.org
  WebApplication data, and a crawlable description shown while the globe
  loads. The app is listed in the site's sitemap.

## [0.2.0-alpha.14] - 2026-10-22

### Fixed
- The sample-drawing tool stayed on after leaving Classify, so globe clicks
  elsewhere added hidden training points and stopped selecting markers.
- Classify froze on files with thousands of polygons: each polygon was
  masked against the whole grid; it is now masked only over its box.
- Classify trains on at most 20,000 sample pixels, sampled within each
  class, so very large sample files no longer take tens of minutes.
- Drawn training points now have the same colour as their class on the map.

## [0.2.0-alpha.13] - 2026-10-21

### Added
- **ForestEye: canopy loss since 1985.** Yearly Landsat NBR composites (5,
  8 or 12 years), and for each pixel the largest drop of at least 0.25 from
  dense canopy (NBR 0.4 or more), dated to the later year. Area per
  period, a map coloured by period, GeoTIFF of the year and CSV per period.
  On Rondonia (1988 to 2016) it found 4,323 ha of loss in 8,117 ha of 1988
  canopy, peaking in 1996 to 2000.
- Classify: draw training points on the globe. Type a class, press Draw
  points, click; switch class and click again. Drawn points join an
  uploaded file's samples or stand alone, each as its own feature in the
  train/test split, and show on the globe in their class colour.

### Removed
- The Urdu, Spanish and French screens and the language picker: the
  interface is English only.

### Verified
- Offline start: in headless Chrome, after one visit the service worker
  held the page, the build files and Cesium's files; with the network off,
  a reload still showed the opening card, the top bar and the globe.

## [0.2.0-alpha.12] - 2026-10-20

### Added
- **Classify** (Phase 3): land-cover classification with uploaded training
  samples (points or polygons, GeoJSON or zipped shapefile). Random forest
  (50 trees) on eight features from a Sentinel-2 or Landsat composite,
  samples split into training and test sets by feature, confusion matrix,
  overall accuracy, kappa, producer's and user's accuracy, F1, feature
  importance, class areas, GeoTIFF of the class map and CSV of the matrix.
  A built-in Lahore example (labels from ESA WorldCover 2021) to try it.
- **Error-adjusted areas** for classifications, with 95% confidence
  intervals (Olofsson et al. 2014), tested against the paper's worked
  example; labelled indicative when the test samples were not drawn at random.
- The service worker caches content-hashed build files and Cesium's files,
  so return visits load from the cache and the app opens offline.

## [0.2.0-alpha.11] - 2026-10-19

### Added
- **Watch my places**: with saved places, the app checks hazard news,
  USGS earthquakes and GDACS alerts near each one when it opens; the star
  button shows a count and My places lists what is near each place.
- **Rain lately** in the area overview: the last 3, 7 and 30 days of rain
  against the same days in 1991 to 2020, and a note on landslide
  conditions when an unusually wet week falls on steep ground (not a forecast).
- **Languages**: Urdu (right to left), Spanish and French for the top bar,
  opening card, Analyse menu and area overview, with a language picker.
  Place names come back in the chosen language.
- An error boundary around each panel, so one failing panel no longer
  blanks the page.

### Changed
- Accessibility: every main screen passes axe-core with no violations
  (landmarks, heading order, menu and dialog roles).
- Phones: the place search keeps its width in the top bar.
- Cesium and React load as separate cached files: after a release,
  returning visitors download 366 KB instead of 4.8 MB.
- The news scan is requested twice an hour, and the list shows how old the
  last scan is.
- Shared links accept only numbers, dates, short words and lists of years.

### Fixed
- Space activated the timeline instead of the focused button.
- A drawn or uploaded area kept the previous Analyse-here centre.
- Opening a new area left an old analysis running, whose result then
  replaced the new overview.
- Saving a second "Drawn area" replaced the first.

## [0.2.0-alpha.10] - 2026-10-16

### Added
- **HeatWatch** (Heat, and one-click analysis 6): hot-season land surface
  temperature from Landsat Collection 2, its spread, how much cooler
  vegetated ground is than bare or built ground, and change since an
  earlier year.
- **My places** (M, or the star button): saved areas and the last 15
  analyses, kept in this browser; Run again repeats an analysis after a
  reload. Shift+S saves the current area.
- **Terrain** in the area overview, from the AWS Terrain Tiles: elevation
  range, lowest and highest points, average slope and slope classes.
- **Measuring tool** (D): distance along the ground and enclosed area.
- **GeoTIFF export** for change, burn, flood and heat results run in the
  browser, georeferenced in their UTM zone, with a note on what the values mean.
- **Print report**: the area overview on white paper or as a PDF.
- Index series and heat results can be shared as links and re-run.

### Verified
- Traced region outlines on a real NDVI change in Lahore: 30 regions drawn
  as their shapes (up to 141 vertices) instead of boxes.

## [0.2.0-alpha.9] - 2026-10-16

### Added
- **Analyse here.** One click on the globe (or A) makes a square area of
  2, 5, 10 or 25 km around the spot, named from OpenStreetMap, and opens an
  overview: ESA WorldCover land-cover shares and map, the 1991-2020 climate
  with the last twelve months ranked against it (ERA5 via Open-Meteo), and
  hazard news, earthquakes and alerts nearby.
- **One-click analyses** in the overview, each with its defaults stated:
  vegetation change since 2000, an 8-year index series since 1990, surface
  water through time, built-up growth, tree cover, a flood check on the last
  14 days and a burn check on the last 30. Keys 1 to 7 start them.
- **ForestEye** (Forests): tree cover per year from the Impact Observatory
  maps, gains and losses, and what lost tree cover became.
- **Index series in the browser**, so Research works on the live site: up to
  12 years, per-decade trends from years with a clear view of most of the area.
- **Keyboard shortcuts** for navigation, area tools, the timeline and sharing;
  ? lists them.
- CSV export of browser results, and an Earth Engine script for change and
  burn analyses run in the browser.

### Changed
- Change and flood regions are drawn as traced outlines instead of bounding
  boxes, and are shown with the result.
- Drawing or uploading an area outside an analysis opens its overview; every
  analysis panel links back to the overview of its area.

### Fixed
- Clicking a news marker on the globe did nothing.

## [0.2.0-alpha.8] - 2026-10-15

### Added
- **Hazard news on the globe** (Live → In the news). Every hour a GitHub
  Actions job scans about 45 RSS feeds from more than 30 news outlets and UN services
  for earthquakes, floods, landslides, storms, wildfires, heavy rain and
  other natural hazards, places each headline from the place names in it
  (GeoNames), groups headlines about the same event, and republishes the
  site. Each story links to its sources, says how exactly it was placed, and
  is checked against the USGS earthquake catalogue and GDACS alerts.
- **"How did it happen?"** for each story: rain in the 3, 7 and 30 days
  before the event (or heat, or 90-day drought) ranked against the same days
  in every year from 1991 to 2020 (Open-Meteo, ERA5), and for earthquakes
  the depth and energy explained from the USGS record.
- **"See it from space"**: one click proposes FloodLens, FireWatch or a
  landslide-scar search with dates and an area worked out from the story,
  confirmed before anything downloads.
- The Live panel is split into three tabs (news, agency alerts, map layers)
  so it opens on one short list instead of everything at once.

### Changed
- **Simpler first screen.** The top bar has three entries, Live, Explore and
  Analyse; Analyse opens a menu that lists each analysis by the question it
  answers ("Where did flood water spread?"). The opening card offers three
  choices instead of seven, with the worked examples in one line beneath.
  The disabled Forests and Carbon buttons are gone (they are on the roadmap).
- The Layers panel starts closed and opens the first time Explore is chosen.

## [0.2.0-alpha.7] - 2026-10-15

### Added
- **FireWatch** (Fires mode): burn severity from dNBR with the Key and Benson
  (2006) classes, area per class and a severity map, from Landsat or
  Sentinel-2, in the browser. SWIR-2 is downloaded only for this analysis.
- **UrbanEye** (Cities mode): built area per year from 2017 to 2023, where it
  grew, and what land it replaced, counted from the Impact Observatory annual
  land-cover maps in the browser. Labelled MODELED, since the maps are
  machine-learning classifications.
- Shareable links for browser analyses: the link carries the recipe and
  re-runs the analysis on the recipient's device after they confirm.
- README rebuilt around real screenshots and an animation of the live app,
  CITATION.cff, a code of conduct, and issue and pull request templates.

### Changed
- The opening card is lower and shorter, so the globe is visible on arrival.
- Phones: the mode menu is a scrollable strip (it was hidden, which made
  every analysis unreachable on a phone), the top bar no longer overflows, the
  layers panel starts closed, and the opening card has a close button.

Phase 2 in progress.

### Added
- **FloodLens.** Flood extent from Sentinel-1 radar (RTC, VV) with before,
  flood and optional after windows. One relative orbit is used throughout,
  chosen by its worst-period coverage of the area. Water is separated with
  Otsu's threshold when the histogram is bimodal, otherwise a fixed -17 dB,
  and a flooded pixel must also have dropped by 3 dB. Reports flooded area,
  pre-existing water, recession, threshold sensitivity, and flooded cropland
  and built-up area from ESA WorldCover 2021.
- Floods mode in the interface, with the flood-extent and radar layers on the
  globe and a stored example (Indus at Layyah, 2022) in the hosted demo.
- `backend/Dockerfile` and `docs/DEPLOY.md` for hosting the backend; the
  Pages build reads the backend address from a repository variable.

- **Live hazards mode**, aimed at the general public: red and orange alerts
  from GDACS as markers and a list, and map layers for active fire detections
  (NASA VIIRS), fire danger forecast (Copernicus GWIS), river flood forecasts
  for days 1 to 3 and 4 to 10, and observed flood extent (Copernicus GloFAS /
  GFM). Each layer says whether it is observed or modelled and what it is not.
- **Installable app.** A web manifest and service worker let browsers install
  EarthPulse as a standalone window. Nothing is cached.
- Earthquakes of the past week (USGS) in the Live view, search by typed
  coordinates with no network request, a Reset view control, and the time the
  live feeds were last read. These ideas were adapted from God's Eye View
  (MIT); no code, assets or data were taken from it.
- **Change detection and FloodLens in the browser.** Both now run on the
  visitor's device and therefore on the hosted site: the same composites,
  indices, thresholds, orbit selection, Otsu test, land-cover intersection and
  warnings as the backend. Regions are found by connected-component labelling
  and drawn as bounding boxes with their true areas.
- File reads time out and retry, so one stalled download no longer blocks an
  analysis, and the analysis grid now steps through the files' own overview
  levels (30, 60, 120 m ...), which reads provider-averaged pixels instead of
  subsampling a finer level.
- **Browser analysis engine** (`frontend/src/engine/`). Scene search,
  cloud-optimised GeoTIFF reading, cloud masking, compositing and map
  rendering run in a web worker on the visitor's machine. The grid size and
  download parallelism follow the device's reported cores and memory, and the
  visitor can choose fast, balanced or detailed.
- **WaterWatch**, built on that engine: yearly MNDWI water maps, area series
  with gaps kept as gaps, persistence, lost and gained water, a year player on
  the globe, and CSV, JSON and PNG export. It works on the hosted site.
- **Area prompt.** Entering an analysis mode asks which area to study, with
  draw rectangle, draw polygon, upload (zipped shapefile or GeoJSON) and
  example areas. Uploaded files are read in the browser.

### Known limits
- No landslide layer: no open landslide forecast service could be reached.
- Live layers are other agencies' products shown as published; EarthPulse has not validated them.
- The installed app was not test-installed; only the manifest and worker were built.
- Radar is slow on a slow connection: each Sentinel-1 pass costs about 10 MB.
- The browser and backend engines give close but not identical numbers.
- The index series and the Earth Engine script still need the backend.
- Browser-run results live in the tab; they have no shareable link yet.
- Shapefile upload is unit tested on parsed input but has not been tried with
  a real .zip in a browser.
- No accuracy assessment of the flood maps or the water maps. Elevation context is missing.
- The Dockerfile has not been built on a host yet.

## [0.1.1] - 2026-10-06

### Added
- Hosted mode for static deployment: with no analysis service configured, the
  client requests imagery layers from Planetary Computer directly and serves
  exported analyses as stored results. New analyses are refused with an
  explanation instead of failing.
- `backend/scripts/export_static.py`, which exports a finished analysis for
  the hosted demo; the Lahore District 1993 and 2025 NDVI analysis is included.
- GitHub Pages deployment workflow. Live at
  https://moosarazauaf.github.io/earthpulse/.
- Author credit in the interface and the README.

### Changed
- Imagery layers no longer request tiles below their first zoom level.
- The dev server reads the API address from `frontend/.env.development`.

## [0.1.0] - 2026-10-06

First working release: explore four decades of imagery on a globe and run a
real change analysis with its evidence attached.

### Added
- FastAPI backend reading Landsat Collection 2 Level-2 and Sentinel-2 L2A
  from the public Planetary Computer archive, with no API key.
- Bi-temporal index change detection (NDVI, NDWI, MNDWI, NDBI): masked median
  composites, change raster, threshold sensitivity, vectorised regions.
- Multi-year index series that reports missing years instead of filling them.
- Annual imagery layers (true colour, false colour, four indices) through a
  tile proxy with fixed server-side presets.
- Analysis IDs, stored records, exports (GeoJSON, CSV, JSON, GeoTIFF) and an
  Earth Engine script generator that names the same scenes.
- React + CesiumJS client: layer panel, timeline with playback, swipe / blink /
  opacity comparison, rectangle and polygon AOI drawing, analysis and evidence
  panels, data-sources sheet, shareable URLs, Lahore guided tour.
- Host allowlist for outbound requests, sanitised errors, rate limiting,
  strict request validation.
- 34 backend tests on a synthetic provider with a known answer; 15 frontend
  tests; CI workflow.

### Known limits
- A district-sized analysis takes two to four minutes.
- The generated Earth Engine script has not yet been run in Earth Engine.
- Polygon drawing and the blink and opacity comparison modes have unit-level
  coverage only; rectangle drawing and swipe were checked in a browser.
- See docs/ARCHITECTURE.md for the rest.

## [0.0.1] - 2026-10-06

### Added
- Repository scaffold, license, environment template.
