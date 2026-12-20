<div align="center">

# 🌍 Earthsift

*(formerly EarthPulse)*

### See what is changing on Earth, with the evidence behind every number.

**[Open the live app →](https://moosarazauaf.github.io/earthsift/)**

No account. No API key. No server. Satellite analyses run on your own computer.

If Earthsift is useful to you, a ⭐ helps other researchers find it.

[![CI](https://github.com/moosarazauaf/earthsift/actions/workflows/ci.yml/badge.svg)](https://github.com/moosarazauaf/earthsift/actions/workflows/ci.yml)
[![Deploy](https://github.com/moosarazauaf/earthsift/actions/workflows/pages.yml/badge.svg)](https://moosarazauaf.github.io/earthsift/)
[![License: MIT](https://img.shields.io/badge/license-MIT-5fd0c5.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/moosarazauaf/earthsift?include_prereleases&color=7bd88f)](https://github.com/moosarazauaf/earthsift/releases)

<img src="docs/media/tutorial/06-storm-tracker.jpg" alt="Earthsift in the dark theme: a tropical cyclone's track, forecast path and wind zones on the 3D globe, with earthquake and fire markers, the Live console at the top and the storm list on the right" width="100%">

</div>

Earthsift is a free, open-source remote sensing web app for researchers,
students, journalists and anyone curious about a place. It puts four decades of open satellite imagery, live hazard feeds and
a reproducible analysis engine on one 3D globe in the browser. Ask *"what
changed here?"* about any place on Earth and get an answer that names the
scenes, the method and the limits behind it.

**[Jump to the tutorial: how to use Earthsift](#tutorial-how-to-use-earthsift)**

## Why it is different

- **It runs on your machine.** Change detection, flood mapping and
  surface-water tracking happen in a web worker in your browser, which reads
  Landsat, Sentinel-1 and Sentinel-2 files straight from the public archive.
  The heavy work happens on visitors' machines, so the site itself is just
  static files on free hosting.
- **No claim without evidence.** Every result lists the exact scenes used,
  the cloud mask, the formula, the threshold, how sensitive the answer is to
  that threshold, and what the method cannot see. Values are labelled
  *observed*, *derived*, *modelled* or *estimated*, never mixed up.
- **Share a link, not a screenshot.** A shared analysis link carries the full
  recipe. Whoever opens it re-runs the same analysis on their own device.
  [Try one: surface water at Mangla Reservoir, 2000 and 2025.](https://moosarazauaf.github.io/earthsift/?lat=33.15&lon=73.7&h=90000&run=eyJ2IjoxLCJrIjoid2F0ZXIiLCJtIjoyNTAwMDAsInIiOnsiYW9pIjp7InR5cGUiOiJQb2x5Z29uIiwiY29vcmRpbmF0ZXMiOltbWzczLjU1LDMzLjAyXSxbNzMuODUsMzMuMDJdLFs3My44NSwzMy4zXSxbNzMuNTUsMzMuM10sWzczLjU1LDMzLjAyXV1dfSwibGFiZWwiOiJNYW5nbGEgUmVzZXJ2b2lyIiwiZGF0YXNldCI6ImxhbmRzYXQiLCJ5ZWFycyI6WzIwMDAsMjAyNV0sInN0YXJ0TW9udGgiOjEwLCJlbmRNb250aCI6MTIsInRocmVzaG9sZCI6MCwibWF4Q2xvdWQiOjIwfX0)
- **Your area, your file.** Draw a rectangle or polygon, or drop in a zipped
  shapefile or GeoJSON. It is read in the browser and never uploaded.

## Tutorial: how to use Earthsift

Ten minutes, no account. Every step works in the [live app](https://moosarazauaf.github.io/earthsift/);
press <kbd>?</kbd> there at any time for the keyboard shortcuts.

### 1. Get your bearings

<img src="docs/media/tutorial/01-start.jpg" alt="The opening card: a question box and eight starting points by need, over the globe" width="100%">

- The opening card asks **what you need to know about a place**. Type a question in plain words
  (*"has Nowshera flooded before?"*) or pick the card that fits you: land buyers, aid teams,
  families, climate projects, planners, students, GIS users.
- Close it with **×** to see the globe. Drag to spin, scroll to zoom, right-drag to tilt.
- **Live**, **Explore** and **Analyse** at the top switch between what is happening now, satellite
  imagery by year, and the nine analyses.
- The **sun and moon** button switches between the light and dark theme; Earthsift starts in your
  device's setting and remembers your choice.

### 2. Find anything with one box (<kbd>Ctrl</kbd> <kbd>K</kbd>)

<img src="docs/media/tutorial/02-palette.jpg" alt="The command palette with Lahore typed: two places, and an option to ask Sentri" width="70%">

Press <kbd>Ctrl</kbd> <kbd>K</kbd> (<kbd>⌘</kbd> <kbd>K</kbd> on a Mac), or the **Ctrl K** key in the search box.
Type a place, a layer, an analysis or a tool; use the words you know: *smog* finds air quality,
*hurricane* the storm tracker, *ruler* the measuring tool. <kbd>↑</kbd> <kbd>↓</kbd> to move,
<kbd>Enter</kbd> to run, <kbd>Esc</kbd> to close. Anything else becomes a question for Sentri.

### 3. Is this place safe?

<img src="docs/media/tutorial/03-risk-check.jpg" alt="The area overview for 10 km around Nowshera: the risk check rates flooding High, hill torrents and landslides Low, each with its tested record" width="100%">

1. Click any spot on the globe, or search a place, and choose **Is it safe? Overview**.
2. The **Summary** tab rates **Flooding**, **Hill torrents**, **Landslides** and **the next 7 days**
   as **High**, **Worth checking** or **Low**, each with the reason in one sentence.
3. Under each rating is **how it did when tested** on the 2022 Pakistan floods (all 18 areas rated
   High flooded; 3 of 8 rated Worth checking did). Treat *Worth checking* as a reason to look closer,
   not a verdict.
4. The other tabs answer the next questions: **Land** (land cover, terrain, *if the river rises*),
   **People**, **Weather** (field work, rain, climate, solar power) and **Analyse** (one-click analyses).
5. **Save** keeps the place, **Share** sends a link that opens this overview, **Print report** gives
   a PDF of every tab.

### 4. Air quality and smog near you

<img src="docs/media/tutorial/04-air.jpg" alt="The air card for a place near Lahore: US AQI 247, very unhealthy, PM2.5 nine times the WHO guideline, advice, a 5-day chart and each day's cleanest hours" width="45%">

Switch on **Air quality** (<kbd>Q</kbd>, or the [air quality map](https://moosarazauaf.github.io/earthsift/air-quality-map/)
page) and click any place. You get the **US AQI and PM2.5 now** against the WHO daily guideline, what the US EPA
advises at that level, a **5-day hourly forecast**, each day's worst and cleanest daytime hour, and the
cleanest hours of the next day to go out or air your rooms. **Download** gives the hours as CSV. The Layers panel
ranks **476 cities** by today's air. It is a regional model (about 40 km), not one street.

### 5. Wind at any place, and wind data

<img src="docs/media/tutorial/05-wind.jpg" alt="The wind card for Karachi: 7 km/h from the south-east with gusts of 20, a 7-day chart of speed and gusts, and a wind rose" width="45%">

Switch on **Surface wind now** (<kbd>B</kbd>, or the [wind map](https://moosarazauaf.github.io/earthsift/wind-map/))
to watch the wind flow around the world, then click a place: wind and gusts now, a **7-day hourly chart**,
a **wind rose** of where it will mostly come from, and the hours as **CSV**. In the Layers panel,
**Download the world grid** saves the current wind at 504 points across the globe.

### 6. Follow storms, earthquakes and disasters live

<img src="docs/media/tutorial/06-storm-tracker.jpg" alt="Live in the dark theme: cyclone XAVIER's track and wind zones, the storm list, and the Live console" width="100%">

1. Press **Live** (<kbd>L</kbd>). The **Live console** across the top shows the UTC time and one switch per
   feed with its count: earthquakes (M2.5 and above, 7 days), wildfires and storms from NASA, tropical
   cyclones, agency alerts, news and satellites. Click a feed to hide or show it.
2. The **Storms** tab (or the [storm tracker](https://moosarazauaf.github.io/earthsift/storm-tracker/) page)
   lists every hurricane, typhoon and cyclone of the past 30 days. Pick one to draw its track by strength,
   the dashed forecast path, the uncertainty cone, the 60/90/120 km/h wind zones and the people within 100 km.
3. Click any marker on the globe for its card: an earthquake's depth and expected damage, a fire's source report,
   an alert's GDACS report. Icons keep their shape at every zoom: a **circle** for ground hazards, a **pentagon**
   for fire and heat, a **square** for water, a **hexagon** for air, a **diamond** for official alerts.

These feeds repeat agencies' data automatically. For safety decisions, follow your national weather service.

### 7. Keep an eye on your places

<img src="docs/media/tutorial/07-my-places.jpg" alt="My places: a saved area with its weather, wind, air quality and a warning of unhealthy air this week" width="60%">

Save any area (**Save**, or <kbd>Shift</kbd> <kbd>S</kbd>), then open **My places** (<kbd>M</kbd>). Each place shows
its temperature, wind and air now, any warning for the week ahead (heavy rain, dangerous heat, frost, gales,
unhealthy air), and hazard news, earthquakes and alerts nearby. It is kept in your browser only.

### 8. Run a satellite analysis

<img src="docs/media/tutorial/08-flood-analysis.jpg" alt="FloodLens set up for the Indus at Layyah: the area on the globe and the dates before and during the 2022 flood" width="100%">

1. Open **Analyse** and pick a question, for example **Floods: where did flood water spread?**
2. Choose an area: **draw a rectangle or polygon**, **upload** a zipped shapefile or GeoJSON (read in your browser,
   never uploaded), or pick an example such as *Indus at Layyah*.
3. Check the dates and press **Run**. The work runs on your own computer, reading only the parts of each
   satellite scene that cover your area; keep the tab open.
4. Every result lists the scenes, the method, the thresholds and what it cannot see, with GeoTIFF, GeoJSON, CSV
   and Earth Engine exports, and a link that lets anyone re-run the same analysis.

### 9. Ask Sentri

Click **Ask Sentri** (bottom right) and ask in plain words: *"Is Sukkur safe?"*, *"compare Lahore and Islamabad"*,
*"if the river rises 2 m in Nowshera"*, *"floods in Layyah, August 2022"*, *"carbon stock of Changa Manga"*.
Sentri plans and runs Earthsift's own tools; its numbers always come from them, never from the language model.

### Keyboard shortcuts

| Keys | Does |
|---|---|
| <kbd>Ctrl</kbd> <kbd>K</kbd> | Find anything: places, layers, analyses, tools, or ask |
| <kbd>L</kbd> <kbd>E</kbd> <kbd>O</kbd> | Live, Explore, Overview of the current area |
| <kbd>A</kbd> | Click a spot to open its overview |
| <kbd>R</kbd> <kbd>P</kbd> <kbd>U</kbd> <kbd>D</kbd> | Draw a rectangle, a polygon, upload a file, measure |
| <kbd>Q</kbd> <kbd>B</kbd> <kbd>W</kbd> <kbd>K</kbd> <kbd>G</kbd> | Air quality, wind, rain, clouds, satellites |
| <kbd>M</kbd>, <kbd>Shift</kbd> <kbd>S</kbd> | My places, save the current area |
| <kbd>S</kbd>, <kbd>I</kbd> | Copy a link to this view, save the map as an image |
| <kbd>←</kbd> <kbd>→</kbd>, <kbd>Space</kbd>, <kbd>C</kbd> | Previous or next year, play, compare two years |
| <kbd>Shift</kbd> <kbd>1</kbd>–<kbd>9</kbd>, <kbd>1</kbd>–<kbd>8</kbd> | Open an analysis; run a one-click analysis in an overview |
| <kbd>H</kbd>, <kbd>?</kbd> | Back to the whole Earth, all shortcuts |


## What you can do

### 🔎 One box for everything
Press <kbd>Ctrl</kbd> <kbd>K</kbd> for the command palette: places, saved places, live feeds, every layer
with its state, all nine analyses and the tools, found by the words you use. Anything else goes to Sentri.

### 😷 Air quality and smog near you
Click any place with the air layer on for the US AQI and PM2.5 now, the EPA's advice, a 5-day hourly forecast
and the cleanest hours to go out; 476 cities ranked by today's air.

### 💨 Wind at any place, and world wind data
The animated wind map, plus wind now, a 7-day chart and a wind rose for any place you click, and CSV downloads
for one place or the whole world.

### 🌀 Hurricane, typhoon and cyclone tracker
Every tropical cyclone of the past 30 days from GDACS: track by strength, forecast path and cone, wind zones
and the people nearby.

### 🌊 River watch: flow now and for 30 days
The **Rivers now** layer colours 61 large rivers (14 points on the Indus system) by how they run
against their usual flow, and flags any the forecast takes to their yearly flood peak. Click near any
river and choose **River flow** for today's flow against the usual for the time of year, a 30-day
GloFAS forecast, the typical yearly peak and the record. Saved places warn when their river is rising
to its peak. See the [river flow forecast](https://moosarazauaf.github.io/earthsift/river-flow-forecast/) page.

### 🌳 Deforestation map
Layers → **Tree cover loss since 2001**: every 30 m pixel of tree cover lost from 2001 to 2025, coloured by
year (Hansen et al. / University of Maryland, via Global Forest Watch). Loss includes fire, storms and
plantation harvests, so it is not all deforestation. Click any place for the hectares lost each year within
5 km, the share of the 2000 forest that was lost, the part that burned, a chart, the trend and a CSV.
One more button reads the tree biomass and its carbon there for every mapped year since 2005, with uncertainty. **Forest watch** ranks every country and every Pakistani district by
the tree cover lost in the last five years. Colour the loss by **cause** to see what burned and what was cleared.

### 📤 Share what you see
Every place card (river, fog, cold and heat, air, wind) has a **Share** button: a one-line summary and
a link that opens the same card at the same place, ready for WhatsApp.

### 🥶 Cold and heat: feels like now
Press <kbd>T</kbd> for the feels-like temperature at 476 cities; click any place for wind chill or
heat index now, advice for each level, and each day's coldest and hottest hour for 7 days. See the
[cold wave and heat index map](https://moosarazauaf.github.io/earthsift/cold-wave-heat-index-map/).

### 🌫️ Fog and visibility
Press <kbd>F</kbd> for fog now at 476 cities; click any place for its visibility hour by hour for
3 days, when each foggy spell starts and lifts, and advice for drivers. See the
[fog map](https://moosarazauaf.github.io/earthsift/fog-map/) page.

### 🔔 A briefing for your places
My places shows each saved place's weather, wind and air now, warnings for the week, and hazards nearby.

### 🌗 Light and dark
A clean interface in both themes, following your device, with a switch in the top bar.

### 👆 Click anywhere: what's here?
Click any spot on the globe, as with the Identify tool in a desktop GIS: a
card names the place, gives its height and how often it has been under water
since 1984, and offers the next step: **Is it safe? Overview**, **Land and
terrain**, **Weather and field work**, or **Compare** with another place.

### 🗂️ One place, five tabs
Every area opens on **Summary** (the risk verdicts, the week ahead and what is
happening nearby), with **Land** (land cover, terrain, the river-rise scenario,
water since 1984), **People** (population and official figures), **Weather**
(field work, rain, air, climate, solar power, satellite passes) and
**Analyse** (the one-click analyses) a tap away. Each tab loads when you open
it. The top search box is the same single box for everything: type a place to
go there, or a question (*"Is Sukkur safe?"*) and Sentri answers it.

### 🧭 Start from your question
The opening screen asks *"What do you need to know about a place?"* and
offers the questions people actually bring: is this land safe to build on or
buy, where did the flood reach and who lives there, what is happening right
now, is the coming week safe, how much carbon does this land hold, how has
this place changed, maps and figures for a report, and buffer, terrain and
export for GIS work. Each card opens Sentri with the question ready; or type
your own question and it goes straight to Sentri.

### 🏡 Is this land safe? The risk check
At the top of every area overview, and from Sentri (*"Is Nowshera safe?"*,
*"Has Sukkur flooded before?"*, *"flood risk of Charsadda"*), each hazard gets
one word before any detail. Flooding and hill torrents are **High**,
**Worth checking** or **Low**; landslides and the week ahead are **High**,
**Some** or **Low**. Beside each rating is how it did when tested:

- **Flooding**: how much of the area has been under water only some of the
  time since 1984 (JRC Global Surface Water): floodplain that has flooded
  before and can again.
- **Landslides**: how much of the area is steeper than 15°.
- **Next 7 days**: heavy rain, dangerous heat, frost, gales or unhealthy air
  in the forecast.

For flood-prone places it finds the **nearest higher ground**, at least 10 m
above the centre (a whole block of the height data, so a single building or
tree is not taken for a hill), and draws the way there on the map with its
distance and elevation profile. Nowshera: flooding high, higher ground 1.5 km
north and 15 m up. **Share this risk check** sends the verdicts as text with a
link, through the phone's share sheet (WhatsApp, SMS) or the clipboard.

### 🌊 If the river rises
In the Terrain section of any area, or by asking Sentri (*"what floods if the
river rises 3 m?"*): choose **+1 m**, **+2 m** or **+5 m** and see which ground
floods first, in blue on the map, with the share of the area and hectares.
Water spreads from the area's lowest ground only to connected ground below
the risen level, so a low field behind a ridge or embankment stays dry.
Nowshera, 10 km: 5% at +1 m, 8% at +2 m, 20% at +5 m, along the Kabul River.
It also counts the people living on that ground (GHS-POP 2020): about
3,240 at +3 m. A scenario for planning where to move people and stores, not a
forecast.

### ⚖️ Compare two places
Ask Sentri *"compare Lahore and Islamabad"* or *"Sukkur vs Murree"* and get
both side by side: flooding since 1984, landslide-prone slopes, the next 7
days, people, land cover, rain in an average year, the hottest month and solar
power, with a plain verdict first (*"Islamabad is the safer ground: Lahore has
more flooding risk"*, or *"Different risks: Sukkur's is flooding, Murree's is
landslides"*). For choosing where to buy, build, settle or put a project.

### 🧑‍🌾 Field work, next 48 hours
For farmers and anyone working outdoors: the hours when **heat** makes heavy
work unsafe, from the wet-bulb temperature (heat and humidity together), and
the best **windows to spray crops**: a light breeze, daylight, not too hot, and
no rain due for three hours. In the area overview, or ask Sentri *"when can I
spray in Okara?"*.

### 💬 Ask in plain words
Type a request in the search box, such as *"floods in Layyah in August
2022"*, *"how much has Lake Urmia shrunk since 2000"* or *"is Lahore
growing?"*. Earthsift works out the analysis, finds the place, sizes the
area to it and picks the dates, then shows what it will run and every
assumption it made before anything downloads. If a request cannot be met
(radar before 2014, a fire with no month, a whole country) it says why
instead of guessing. No code and no forms; the full form is still there
for every analysis.

### 🛰️ Sentri, the assistant
**Sentri** is a pixel-art satellite in the corner of the screen (or
**Analyse → Ask Sentri**). Ask it in plain words: *"map the floods in Layyah
from 25 August to 5 September 2022"*, *"how much carbon is stored there?"*,
*"land cover of Islamabad"*, *"how many people live in Peshawar?"*, *"make a
time-lapse of Dubai"*, *"show wind and sea temperature"*, *"is Sukkur safe?"*,
*"buffer 3 km"*, *"slope map of Murree"*, *"export this area as KML"*. A free NVIDIA
Nemotron model on OpenRouter chooses what to do; Earthsift's own code does
it and writes the answer, so numbers, dates and checks never come from the
model. It remembers the conversation ("there", "the same place"), suggests
next steps, keeps the chat in your browser only, and works without the model
through a built-in reader.

Before a flood map downloads anything, Sentri checks the **Sentinel-1
archive** for the dates you chose and flags **mixed relative orbits** and
directions, passes **composited** in the flood window, long windows and thin
baselines. Paste a **Google Earth Engine** Sentinel-1 script and it is checked
in your browser for a missing orbit filter, `.mosaic()` and long composites,
a mean over the flood period, a logarithm on data already in dB, and missing
speckle filtering or before-after comparison.

<img src="docs/media/sentri.jpg" alt="Sentri, the pixel-art satellite assistant, answering 'Carbon stock of Layyah, Pakistan' beside the globe: 24,911 t of carbon in plants (plus or minus 4,118 t) and 200,103 t in the top 30 cm of soil, with a bar chart and error bars that saves as SVG or 300 dpi PNG" width="100%">

### 📐 GIS tools, by asking
QGIS-style analysis without installing anything, from the area overview or
with a short prompt to Sentri:

- **Buffer** an area by a distance (*"buffer 2 km"*); the buffered area
  becomes the area in use.
- **Terrain**: lowest, highest and mean height, mean slope and the share in
  each slope class, with a chart; **hillshade**, **slope** and **aspect**
  maps drawn on the globe.
- **Measure** area, perimeter, centre point and bounding box (area in the
  local UTM zone).
- **Export** the area as **GeoJSON** for QGIS, ArcGIS or Earth Engine, or
  **KML** for Google Earth.

### 🌱 Carbon stock and land cover
For any area: **carbon in plants** (above and below ground, Harmonized Global
Biomass) and **in the top 30 cm of soil** (SoilGrids 2.0), each with its
uncertainty, a chart with error bars, and the CO₂ equivalent. Checked against
an independent sum of the same rasters: Layyah, 20 km square, 95,331 t C in
plants (± 15,885) and 827,188 t C in soil (192,000 to 1.83 million). **Land
use and land cover** gives the hectares and share of each ESA WorldCover class
and draws it on the map.

### 🎞️ Time-lapse videos
**Layers → Save time-lapse video** (or ask Sentri) steps the satellite layer
through up to 21 years, Landsat from 1985 or Sentinel-2 from 2017, takes each
frame only once that year has fully loaded, stamps it with the year, place and
source, and saves an MP4 recorded in your browser.

### 📄 Figures ready for a paper
Every chart saves as **SVG** or a **300 dpi PNG** at 160 mm, in a print style
with title and data source. **Save map image** (<kbd>I</kbd>) makes a print
layout: the view at twice screen resolution in a frame with latitude and
longitude ticks, a scale bar, north arrow, legend and every data credit.

### 🗺️ Find your district
Search for a place and Earthsift outlines the district it lies in, from FAO
GAUL 2024 (45,523 districts worldwide). One click analyses the whole district,
another downloads its outline as GeoJSON. Districts are found by where the
place is, not by spelling, so "Layyah" finds GAUL's "Leiah".

### 🎯 Click a place, get an analysis
Press **Analyse here** (or <kbd>A</kbd>) and click anywhere on the globe. Earthsift
makes a square area of 2 to 25 km around the spot, names it, and in a few
seconds shows its land cover (ESA WorldCover), its terrain (elevation range,
slopes, where landslides are possible), its 1991 to 2020 climate and how the
last twelve months compare, and any hazard news, earthquakes or alerts
nearby. Below that are eight analyses that start with one click or one key
(<kbd>1</kbd> to <kbd>8</kbd>), each with its defaults written next to it: what changed
since 2000, an index series since 1990, surface water through time,
built-up growth, tree cover, how hot the ground gets, whether it is flooded
now, and whether it has burned recently. Drawing or uploading an area opens
the same overview; **☆ Save** keeps it in My places (<kbd>M</kbd>) together with
your recent analyses, **Print report** saves the overview as a PDF, and
**Share** gives a link (`?at=lon,lat,km`) that opens the same overview for
whoever you send it to. A **jump bar** at the top takes you to any of the
overview's sections in one tap. Saved
places are watched: when Earthsift opens it tells you about hazard news,
earthquakes or alerts near any of them. The overview also shows the rain of
the last days against normal, how many people live in the area (GHS-POP
2020), and official figures to check against: World Bank country statistics,
IPC food-insecurity analyses and WFP rainfall anomalies from the UN's
Humanitarian API, with the population cross-checked where both exist. It
also says when an unusually wet week falls on
steep ground, the conditions in which landslides happen, and today's air
quality (US AQI, PM2.5, PM10, NO₂, ozone) with how many of the past seven days
were above the WHO PM2.5 guideline.

<img src="docs/media/area.jpg" alt="Area overview of central Lahore, opened by asking Sentri: a 10 km square outlined on Sentinel-2 imagery, with one-click analyses listed in the side panel, each with its defaults and how long it takes" width="100%">

### ☁️ Clouds, rain and air on the globe
Three switches in the Layers panel, each with a key. **Clouds** (<kbd>K</kbd>)
is EUMETSAT's world cloud map from every geostationary weather satellite,
looping through the past 24 hours on a layer above the globe; fly down to an
area and you pass through it. **Rain** (<kbd>W</kbd>) is NASA's half-hourly
IMERG rain and snow rate for the last 3 hours it has published. **Air
quality** (<kbd>Q</kbd>) colours 476 major cities by their US AQI right now
and lists the five worst. **Satellites, live** (<kbd>G</kbd>) shows where Landsat 8 and 9, Sentinel-2A, 2B and 2C
and Sentinel-1A and 1C are right now, with their orbits, and the area overview
says when each next passes over your area; **Day and night now** shades the
night side in real time. **Views** (<kbd>V</kbd>) switch the globe to night vision,
a thermal look or mono, and the **readout** shows UTC time, the coordinates
under the pointer and camera height. **Population density** shows NASA SEDAC's 2020
Gridded Population of the World, so you can see who lives near a flood or a
fire. **Surface wind** (<kbd>B</kbd>) animates the wind now; **Earth today**
shows NASA's latest sea temperature, vegetation (NDVI), soil moisture, smoke
and dust, and ozone; **Water since 1984** shows where water has ever been
seen (JRC Global Surface Water). Opening an area adds a **7-day outlook**
(heavy rain, heat, frost, gales and unhealthy air, with the cleanest hours of
the day), **solar power** per kW of panels, the **cloud forecast** at each
satellite pass, and how much of the area has been under water. Choosing an area also picks the imagery that suits
it: Sentinel-2 at 10 m for areas up to 40 km across, Landsat beyond that.

### 🔴 See what is happening now
Current red and orange disaster alerts (GDACS), active fire detections (NASA
VIIRS), river flood forecasts and observed flood extent (Copernicus GloFAS),
fire danger (Copernicus GWIS) and the past week's earthquakes (USGS). Each
layer says who publishes it, whether it is an observation or a forecast, and
what it is not. Earthsift shows these products; it is not a warning service.

### 📰 Hazards in the news, and how they happened
Every hour Earthsift scans more than 30 news outlets (BBC, The Guardian, NYT,
Dawn, Rappler, ABC Australia, ReliefWeb and more) for earthquakes, floods,
landslides, storms and wildfires, and puts each story on the globe with links
to every outlet that reported it. Stories are checked against the USGS
earthquake catalogue and GDACS alerts. Open one and Earthsift shows what led
up to it, for example *"54 mm of rain in the 3 days before: wetter than in
any year from 1991 to 2020"*. One click then proposes the satellite analysis
that can test the story: flood water from radar, a burn scar, or landslide
scars.

<img src="docs/media/news-story.jpg" alt="A news story about flooding in Manila, Philippines, opened on the globe: its pixel flood badge labelled on the map, and every outlet's headline with source and age in the side panel" width="100%">

### 🛰️ Compare any two years since 1984
Annual Landsat and Sentinel-2 layers in true colour, false colour and four
spectral indices, with a timeline and a swipe, blink or blend comparison.

<img src="docs/media/timeline.gif" alt="Lahore in Landsat true colour, stepping through 1993, 2003, 2013, 2023 and 2025 as the city grows" width="100%">

<img src="docs/media/swipe.jpg" alt="Lahore under a swipe divider: Landsat 1993 on the left, 2025 on the right, showing the city's growth" width="100%">

### 🌊 Map a flood from radar
**FloodLens** maps flood extent from Sentinel-1, which sees through cloud. It
picks one radar orbit that covers your area in every window, separates water
that was already there, chooses the water threshold from the data, and reports
flooded cropland and built-up land, how many people live on the newly flooded
land, recession, and how much the answer moves if the threshold is off by 1 dB.
Burn maps count the people on burned land the same way, and each disaster
alert in Live says how many people live within 50 to 100 km of it.

<img src="docs/media/flood.jpg" alt="FloodLens result for the Indus at Layyah, 2022: newly flooded land in red beside the river channel in blue, with flooded area, land cover and threshold sensitivity in the side panel" width="100%">

### 🔥 Map how badly land burned
**FireWatch** compares Landsat or Sentinel-2 before and after a fire, computes
the differenced Normalized Burn Ratio (dNBR), and maps burn severity in the
standard classes of Key and Benson (2006), with the area in each class.

### 🌱 Measure change
Pick two years and a season; Earthsift builds cloud-free composites for both,
computes NDVI, NDWI, MNDWI or NDBI, and maps where the index moved past a
threshold, with the largest regions listed and the distribution plotted.

<img src="docs/media/change.jpg" alt="NDVI change across Lahore District between 1993 and 2025, with decrease in orange and increase in green, and a histogram of change" width="100%">

### 🏙️ Follow a city's growth
**UrbanEye** counts built-up land in each annual 10 m land-cover map from 2017
to 2023, maps where it spread, and says what it replaced: crops, trees,
rangeland or bare ground. The maps are machine-learning classifications, and
the result is labelled that way.

### 🌡️ Find the hottest ground
**HeatWatch** maps land surface temperature in the hot season from Landsat's
thermal band, with the average, the hottest tenth, how much cooler green
ground is than bare or built ground (about 4 °C in central Lahore in summer
2025), and the change since an earlier year. It says plainly that this is
late-morning ground temperature, not air temperature.

### 🌳 Check tree cover
**ForestEye** follows the Trees class of the same annual maps: where tree
cover was lost and gained from 2017 to 2023, and what the lost tree cover
became (crops, pasture, buildings). It says plainly that leaving the Trees
class is a change of map class, not deforestation as FAO defines it. For
the years before those maps, **canopy loss since 1985** finds, pixel by
pixel, the largest drop in the Landsat burn ratio from dense canopy and
dates it, so the history of clearing shows period by period.

### 🗺️ Classify land cover with your own samples
Upload training points or polygons (GeoJSON or a zipped shapefile) with a
class attribute, and **Classify** trains a random forest on a Sentinel-2 or
Landsat composite in your browser, maps every pixel, and reports a
confusion matrix, overall accuracy, kappa, and producer's and user's
accuracy on samples held back from training. The split is made by feature,
not by pixel, so pixels from one polygon never sit on both sides and the
accuracy is not inflated. Class map as GeoTIFF, confusion matrix as CSV.
A Lahore example set is built in to try it.

### 📈 Follow an index for decades
**Research** computes mean NDVI, NDWI, MNDWI and NDBI over your area for up
to 12 years since 1984, with per-decade trends that leave out years with too
little clear view. Every result exports as CSV and JSON; change, burn, flood and
heat maps as GeoTIFF for QGIS or ArcGIS; and change and burn analyses also as
a Google Earth Engine script that repeats them with the same scenes. **Methods text** copies a
ready-to-paste methods paragraph and reference list for any result, written
from its record: data, method, formula, cloud mask, scene dates, grid and
limits. The measuring tool (<kbd>D</kbd>) gives distances and areas on the ground, and an elevation profile along any line you draw.

### ⌨️ Keyboard first
<kbd>L</kbd> Live, <kbd>E</kbd> Explore, <kbd>A</kbd> Analyse here, <kbd>M</kbd> My places, <kbd>D</kbd> measure, <kbd>R</kbd>/<kbd>P</kbd> draw, <kbd>U</kbd> upload,
<kbd>←</kbd>/<kbd>→</kbd> years, <kbd>Space</kbd> play, <kbd>C</kbd> compare, <kbd>/</kbd> search,
<kbd>Shift</kbd>+<kbd>1</kbd>–<kbd>9</kbd> analyses, <kbd>Ctrl</kbd>+<kbd>K</kbd> find anything. Press <kbd>?</kbd> in the app for the full list.

### 💧 Track surface water year by year
**WaterWatch** maps water for up to nine years, plots the area through time
(missing years stay empty, never interpolated), and shows how persistent each
water pixel is and what was lost or gained. A year player steps through the
maps on the globe.

## How it works

```mermaid
flowchart LR
  A[You choose an area<br/>draw or upload] --> B[Web worker<br/>in your browser]
  B -->|STAC search| C[(Planetary Computer<br/>public archive)]
  C -->|only the pixels<br/>under your area| B
  B --> D[Cloud mask,<br/>median composite,<br/>index or radar threshold]
  D --> E[Maps on the globe<br/>numbers + evidence<br/>exports + share link]
```

The engine reads cloud-optimised GeoTIFFs with HTTP range requests at the
resolution it needs, so a district-sized analysis downloads a few megabytes
per scene rather than gigabytes. It picks the working resolution from your
device's cores and memory, and you can trade detail for speed.
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) has the full design, including
the optional Python backend.

| Data | Resolution | Since | Used for |
|---|---|---|---|
| Landsat 4–9 Collection 2 L2 | 30 m | 1984 | Year layers, change, water |
| Sentinel-2 L2A | 10 m | 2016 | Year layers, change, water |
| Sentinel-1 RTC (radar) | 10 m | 2014 | FloodLens |
| ESA WorldCover 2021 | 10 m | 2021 | Land under floodwater |
| Impact Observatory annual land cover | 10 m | 2017 | UrbanEye |
| GDACS, NASA FIRMS, GloFAS, GWIS, USGS | varies | live | Live view |
| News RSS feeds + GeoNames gazetteer | headline | hourly | Hazard news |
| Open-Meteo (forecast models, ERA5) | ~10–25 km | 1991 | Weather, climate context, wind layer |
| Landsat Collection 2 surface temperature | 100 m (as 30 m) | 1984 | HeatWatch |
| AWS Terrain Tiles (SRTM, GMTED2010) | ~30 m | static | Terrain in the area overview |
| NASA JPL MUR sea surface temperature | ~1 km (shown at 2 km) | daily | Earth today: sea temperature |
| NASA MODIS NDVI and aerosol, SMAP soil moisture, OMPS ozone (GIBS) | 250 m to 50 km | daily / 8-day | Earth today layers |

All of it is open and keyless. Licences and attribution are in
[docs/DATA_SOURCES.md](docs/DATA_SOURCES.md).

## Run it yourself

The live app needs nothing installed. To develop:

```bash
git clone https://github.com/moosarazauaf/earthsift
cd earthpulse/frontend
npm install
npm run dev
```

Open http://localhost:5173. That is the whole application; analyses run in
the browser. The optional Python backend (multi-year index series, Earth
Engine script export) is described in [docs/DEPLOY.md](docs/DEPLOY.md).

Earthsift can also be installed as a desktop app from Chrome or Edge (the
install icon in the address bar).

## Honest limits

- Analyses download imagery, so speed depends on your connection. A
  district-sized Sentinel-1 flood analysis is about 10 MB per radar pass.
- No result has been validated against ground data. Every result says so and
  shows how sensitive it is to its own threshold.
- An index change is not a land-cover class and does not show a cause.
- Live layers are other agencies' products, shown as published.
- News stories are found by keyword and placed by place name, automatically.
  Some will be off-topic or misplaced; every story links to its sources.
- Carbon stock shows plants as they were in 2010 and soil to 30 cm only;
  soil carbon from SoilGrids is modelled and its range is wide.
- The Flooding rating was scored against Earthsift's own radar map of the 2022
  Pakistan floods on 94 random 10 km squares: it flagged 21 of 24 flooded
  squares (recall 88%, 95% interval 69 to 96%), and 21 of the 26 squares it
  flagged did flood (81%, 62 to 91%). All 18 rated High flooded, but only 3 of
  the 8 rated Worth checking did. The separate Hill torrents rating is
  weak: 4 of the 11 squares it flagged flooded, and so did 20 of the 83 it
  rated Low. See
  [docs/VALIDATION.md](docs/VALIDATION.md).
- The risk check's flood history ends in 2021 and misses floods that came and
  went between satellite images, under cloud, or in town streets. It is a
  first look, not a survey: check with local authorities before building or
  buying.
- Sentri's free model can misread a request. It never reports a number it did
  not get from Earthsift's code, and a planned analysis only runs when you
  press Run.

## Roadmap

Pre-2017 built-up history, land-cover classification through Sentri, soil carbon below 30 cm, carbon change over
time, and story mode. See [docs/ROADMAP.md](docs/ROADMAP.md) and
[CHANGELOG.md](CHANGELOG.md).

## Contributing

Contributions are welcome, especially new open data sources and analyses. Read [CONTRIBUTING.md](CONTRIBUTING.md) first: it sets the
scientific rules every change must follow. Issues labelled
[good first issue](https://github.com/moosarazauaf/earthsift/labels/good%20first%20issue)
are a good place to start.

## Citing Earthsift

If Earthsift helps your research, cite it with the metadata in
[CITATION.cff](CITATION.cff) (GitHub's "Cite this repository" button), and
cite the data providers listed in [docs/DATA_SOURCES.md](docs/DATA_SOURCES.md).

## Acknowledgements

Imagery and catalogue access: Microsoft Planetary Computer, USGS, ESA and the
Copernicus programme. Hazard feeds: GDACS, NASA FIRMS and GIBS, Copernicus
Emergency Management Service, USGS. Globe: CesiumJS. Several interface ideas
(grouped layers that state their source and limits, click-to-inspect markers,
one-click reset, coordinate search) came from studying
[God's Eye View](https://github.com/bilawalsidhu/gods-eye-view) by Bilawal
Sidhu and Sameh Khamis (MIT). No code, assets or data from that project are
included; Earthsift covers environmental change and hazards and does not
track aircraft, vessels, cameras or people.

## Author

Built by **Muhammad Moosa Raza**, remote sensing and GIS
([portfolio](https://moosarazauaf.github.io/), [GitHub](https://github.com/moosarazauaf)).

## Responsible use and licence

Earthsift works at landscape scale on public data and does not identify,
track or profile people. Code: MIT ([LICENSE](LICENSE)). Data keeps its
providers' licences.

## Legal compliance

- **Privacy Policy** — No personal data is collected or sent to any server. All analyses run locally in your browser. See the in-app Privacy Policy (footer → Privacy) or [the policy text](https://moosarazauaf.github.io/earthsift/?legal=privacy).
- **Cookie Policy** — Earthsift uses only browser localStorage (no cookies) for preferences, saved areas, and analysis history. No analytics or tracking. See the in-app Cookie Policy (footer → Cookies).
- **Terms of Service** — Free, open-source, no warranty. Do not use for decisions affecting life, property, or regulatory compliance without independent verification. See the in-app Terms of Service (footer → Terms).

All three open from the links at the bottom right of the app.
