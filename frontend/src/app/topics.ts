/**
 * One page per thing people search for (a wind map, a soil moisture map…).
 * At build time each becomes /<slug>/index.html with its own title, description
 * and text for search engines (see vite.config.ts); in the browser the same
 * app opens with that layer already on.
 */
export const SITE = "https://moosarazauaf.github.io/earthsift/";

export interface Topic {
  slug: string;
  /** Under 60 characters: the page title in search results. */
  title: string;
  /** Under 160 characters: the snippet under it. */
  description: string;
  h1: string;
  intro: string;
  points: string[];
  /** Store fields set when the page opens. */
  preset: Record<string, unknown>;
  /** Questions people search, answered on the page and marked up for search engines. */
  faq?: [question: string, answer: string][];
}

export const TOPICS: Topic[] = [
  {
    slug: "wind-map",
    title: "World Wind Map: Live 3D Wind Speed & Direction | Earthsift",
    description: "Free real-time world wind map on a 3D globe: wind speed, gusts and direction anywhere, a 7-day forecast and wind rose, and global wind data as CSV.",
    h1: "World wind map: live wind on a 3D globe",
    intro: "A real-time wind map of the whole Earth. Particles drift with the current wind 10 m above the ground, coloured by speed from calm to gale. Click any place for its wind now, gusts and direction, the next 7 days hour by hour, a wind rose, and the numbers to download.",
    points: [
      "Live wind speed and direction worldwide, animated on a 3D globe you can spin and zoom",
      "Click anywhere: wind now in km/h and m/s, gusts, the Beaufort scale and a 7-day hourly forecast",
      "Wind rose for the week ahead, to see where the wind mostly comes from",
      "World wind data to download: the global grid, or any place hour by hour, as CSV",
      "Combine with clouds, rain and air quality layers; free, open source, no account",
    ],
    faq: [
      ["Is this wind map real time?", "Yes, as far as weather models allow. The animated wind is the current hour from Open-Meteo's forecast models, refreshed every 15 minutes in the page. It is a model estimate, not a reading from a weather station."],
      ["How do I see the wind at my location?", "Switch on the wind layer (it is on by default on this page) and click any place on the globe. A card shows the wind speed and gusts now, the direction it blows from, a 7-day hourly chart and a wind rose."],
      ["Can I download world wind data?", "Yes. In the Layers panel, Download the world grid gives the current wind at 504 points every 10 degrees from 60 S to 70 N as CSV. For one place, click it and use Download hourly wind data for 7 days of hourly speed, gusts and direction."],
      ["How accurate is it?", "Point forecasts use the best available model for each place, from about 1 to 25 km across, so valleys, coasts and city streets can differ. The animated flow is drawn from a 10 degree grid, which shows large weather systems such as storms and trade winds, not local gusts."],
      ["Is it free?", "Yes. Earthsift is free and open source, runs in your browser and needs no account. Wind data is from Open-Meteo under CC BY 4.0."],
    ],
    preset: { windOn: true },
  },
  {
    slug: "storm-tracker",
    title: "Hurricane & Cyclone Tracker: Live Storm Paths | Earthsift",
    description: "Free live tracker for hurricanes, typhoons and tropical cyclones worldwide: track, forecast cone, wind zones and people in the path, on a 3D globe.",
    h1: "Hurricane, typhoon and cyclone tracker",
    intro: "Follow every tropical cyclone on Earth on one 3D globe: hurricanes in the Atlantic and eastern Pacific, typhoons in the western Pacific, cyclones in the Indian Ocean and the South Pacific. Pick a storm to see where it has been, its forecast path and uncertainty cone, the areas its winds reach, and how many people live near it.",
    points: [
      "Every hurricane, typhoon and cyclone of the past 30 days, active storms first",
      "Storm track coloured by strength, with the forecast path dashed and the uncertainty cone",
      "Wind zones of 60, 90 and 120 km/h from the latest advisory",
      "People living within 100 km of the storm's centre",
      "Live wind, rain and cloud layers on the same globe; free, no account",
    ],
    faq: [
      ["Where does the storm data come from?", "From GDACS, the Global Disaster Alert and Coordination System run by the United Nations and the European Commission. GDACS gathers the advisories of the regional warning centres, such as the Joint Typhoon Warning Center and NOAA's National Hurricane Center, usually every 6 to 12 hours."],
      ["Is this an official warning?", "No. It repeats the warning centres' advisories automatically, so it can be hours behind them. For decisions about safety, follow your national weather service, such as NOAA in the United States, PAGASA in the Philippines, the Pakistan Meteorological Department or the India Meteorological Department."],
      ["What is the forecast cone?", "The area the storm's centre will probably stay inside, given the usual errors of past forecasts. The storm's winds and rain reach well beyond the cone, so being outside it does not mean being safe."],
      ["What is the difference between a hurricane, a typhoon and a cyclone?", "They are the same kind of storm with different regional names: hurricane in the Atlantic and eastern Pacific, typhoon in the western Pacific, and cyclone in the Indian Ocean and South Pacific."],
      ["Why is no storm active?", "Tropical cyclones are seasonal. The tracker then shows the storms of the past 30 days, so you can still see their paths and the areas they reached."],
    ],
    preset: { mode: "live", liveTab: "storms" },
  },
  {
    slug: "sea-surface-temperature-map",
    title: "Sea Surface Temperature Map, Daily | Earthsift",
    description: "Free daily sea surface temperature map of the world's oceans from NASA JPL MUR satellite analysis, on an interactive 3D globe.",
    h1: "Sea surface temperature map",
    intro: "See how warm the oceans are today. The NASA JPL Multi-scale Ultra-high Resolution (MUR) analysis blends satellite and buoy readings into a gap-free daily map, shown from 0 to 32 °C.",
    points: ["Latest daily ocean temperature, about a day or two behind", "Spot marine heatwaves, warm currents and upwelling", "Legend and source notes alongside the map"],
    preset: { earthLayer: "sst" },
  },
  {
    slug: "vegetation-ndvi-map",
    title: "NDVI Vegetation Map of the World | Earthsift",
    description: "Free global NDVI vegetation map from NASA MODIS, updated every 8 days, plus Landsat and Sentinel-2 NDVI for any place since 1984. In your browser.",
    h1: "Global NDVI vegetation map",
    intro: "How green is the land right now? The Normalized Difference Vegetation Index from NASA's MODIS shows leafy vegetation worldwide at about 250 m, from the best cloud-free view of the past 8 days.",
    points: ["Global NDVI, rolling 8-day composite from MODIS Terra", "Zoom into any place for Landsat (since 1984) and Sentinel-2 NDVI year by year", "Track drought, crop seasons and forest loss"],
    preset: { earthLayer: "ndvi" },
  },
  {
    slug: "soil-moisture-map",
    title: "Soil Moisture Map, Global and Daily | Earthsift",
    description: "Free global soil moisture map from NASA SMAP: water in the top 5 cm of soil, updated daily, to follow drought and wet spells on a 3D globe.",
    h1: "Global soil moisture map",
    intro: "Where is the ground dry and where is it soaked? NASA's SMAP Level 4 analysis merges satellite radiometer readings into a land model to map water in the top 5 cm of soil at about 9 km.",
    points: ["Surface soil moisture worldwide, a few days behind", "Follow drought, irrigation and wet seasons", "Compare with rainfall against the 1991 to 2020 normal for any area"],
    preset: { earthLayer: "soil" },
  },
  {
    slug: "smoke-dust-aerosol-map",
    title: "Smoke and Dust Map: Aerosol Optical Depth | Earthsift",
    description: "Free daily smoke, dust and haze map from NASA MODIS aerosol optical depth, with air quality at major cities, on a 3D globe.",
    h1: "Smoke and dust map",
    intro: "Follow wildfire smoke, desert dust storms and haze from space. Aerosol optical depth from NASA's MODIS on Aqua and Terra shows how much the air dims sunlight, every day.",
    points: ["Daily aerosol optical depth worldwide", "Air quality index at the 300 largest cities and every capital", "Clouds and wind layers to see where it is heading"],
    preset: { earthLayer: "aerosol", airOn: true },
  },
  {
    slug: "ozone-map",
    title: "Ozone Layer Map, Daily Total Ozone | Earthsift",
    description: "Free daily map of total column ozone from NASA OMPS on Suomi NPP, in Dobson units, to watch the ozone hole on a 3D globe.",
    h1: "Ozone layer map",
    intro: "Watch the ozone layer day by day. NASA's OMPS instrument on Suomi NPP measures the total ozone above each point in Dobson units; below about 220 DU is called an ozone hole.",
    points: ["Total column ozone, latest day", "See the Antarctic ozone hole in southern spring", "Legend in Dobson units with source notes"],
    preset: { earthLayer: "ozone" },
  },
  {
    slug: "air-quality-map",
    title: "Air Quality Map & AQI Near Me: Live Smog Map | Earthsift",
    description: "Free live air quality map: AQI and PM2.5 anywhere, a 5-day smog forecast with the cleanest hours to go out, and the worst air among 476 cities today.",
    h1: "Air quality map: AQI and smog near you, live",
    intro: "Check the air in cities around the world. The US air quality index, PM2.5 and PM10 come from the Copernicus Atmosphere Monitoring Service through Open-Meteo, for the 300 largest cities and every national capital.",
    points: [
      "Click anywhere for the US AQI and PM2.5 now, and what they mean for going outside",
      "A 5-day hourly smog forecast, with each day's worst and cleanest hours",
      "The cleanest hours of the next day, to plan exercise, school runs and airing rooms",
      "476 major cities and every capital ranked by today's air, worst first",
      "Download the hourly forecast as CSV; satellite smoke and dust layer for context",
    ],
    faq: [
      ["How do I check the air quality near me?", "Open the map with the air quality layer on (it is on by default on this page) and click your town or any place. You get the US air quality index and PM2.5 now, what they mean for going outside, the next 5 days hour by hour, and the cleanest hours of the next day."],
      ["Why is the smog so bad in Lahore and Delhi in winter?", "From November to January, cold still air near the ground traps smoke from crop burning, traffic, industry and household fires over the Indo-Gangetic plain. With little wind to clear it, PM2.5 can reach 10 to 20 times the WHO guideline for days."],
      ["What do the AQI numbers mean?", "The US EPA index runs from 0 to 500: up to 50 is good, 51 to 100 moderate, 101 to 150 unhealthy for sensitive groups, 151 to 200 unhealthy, 201 to 300 very unhealthy, and above 300 hazardous."],
      ["What is PM2.5 and what is the WHO limit?", "Fine particles under 2.5 micrometres, which reach deep into the lungs. The World Health Organization's 2021 guideline is a daily mean of 15 micrograms per cubic metre; the map shows how many times over it each day is."],
      ["How accurate is it?", "The values come from the Copernicus Atmosphere Monitoring Service model, about 40 km across, through Open-Meteo. It shows the air of a region and its trend well, but not one street, and it can differ from a nearby monitor. It is not a health warning; follow your local authority's advice."],
    ],
    preset: { airOn: true },
  },
  {
    slug: "deforestation-map",
    title: "Deforestation Map: Tree Cover Loss 2001–2025 | Earthsift",
    description: "Free deforestation map of the world: tree cover lost each year from 2001 to 2025 at 30 m from Landsat, on a 3D globe, with forest change counts for any area.",
    h1: "Deforestation map: tree cover loss 2001 to 2025",
    intro: "See where the world's forests have been cleared, burned or harvested since 2001, year by year. The 30 m Landsat record of tree cover loss from the University of Maryland (Hansen et al. 2013, updated to 2025) through Global Forest Watch, coloured from pale yellow for early loss to deep red for the most recent.",
    points: [
      "Tree cover loss for every year from 2001 to 2025, anywhere on Earth, at 30 m",
      "Show all years, the last 10 or 5 years, or 2025 alone",
      "Fire or clearing: colour the loss by cause, and see the share burned at any place and in every country",
      "Forest watch: every country, and every district of Pakistan, ranked by tree cover lost in the last five years",
      "Zoom from a whole continent to one valley on a 3D globe with satellite imagery beneath",
      "Draw an area and run ForestEye for tree cover gained and lost each year since 2017 at 10 m, and Landsat canopy loss since 1985",
      "Tree biomass and its carbon around any point, every year since 2005, from ESA's radar maps with their uncertainty",
      "Carbon stock of any forest in plants and soil, with its uncertainty",
    ],
    faq: [
      ["Is all tree cover loss deforestation?", "No. Loss means a 30 m pixel that had at least 30% tree canopy in 2000 lost it in a given year. That includes permanent clearing for farms or towns, but also wildfire, storms, disease and the harvest of plantations that are later replanted. Regrowth is not shown. Set Colour by to Cause to see which loss burned (orange) and which was cleared, logged or blown down (violet)."],
      ["Where is deforestation happening in Pakistan?", "Turn on the layer and zoom to the northern mountains: most of Pakistan's tree cover is in Khyber Pakhtunkhwa, Gilgit-Baltistan and Azad Kashmir, with riverine and irrigated plantations along the Indus. Losses there are small in area, so zoom in to valley level to see them."],
      ["Which countries lose the most tree cover?", "Turn on the layer: the Forest watch table ranks every country by tree cover lost in the last five years, from Global Forest Watch's own country totals, with the change on the five years before. Russia, Canada and Brazil lose the most by area, much of it in Russia and Canada to fire. A second tab ranks Pakistan's districts."],
      ["Where does the data come from?", "From the Global Forest Change dataset of Hansen and colleagues at the University of Maryland (Science, 2013), updated every year to 2025, served by Global Forest Watch. Methods changed over the years, so compare years with care."],
      ["Can I measure how much forest an area lost?", "Yes: draw or search an area, open Analyse, then Forests. ForestEye counts tree cover gained and lost each year since 2017 from 10 m maps, and a Landsat check finds canopy loss since 1985."],
    ],
    preset: { forestLossFrom: 2001 },
  },
  {
    slug: "cold-wave-heat-index-map",
    title: "Cold Wave & Heat Index Map, Feels Like Now | Earthsift",
    description: "Free feels-like temperature map: wind chill and heat index at 476 cities now, 7 days hour by hour anywhere, and what to do in a cold wave or heatwave.",
    h1: "Cold wave and heat index map: feels like now",
    intro: "How cold or hot it really feels, with wind chill and humidity added to the air temperature. From the weather models through Open-Meteo, graded on the US Weather Service's heat index and Environment Canada's wind chill bands, with plain advice at each level.",
    points: [
      "Feels-like temperature now at 476 cities, with the coldest and hottest listed",
      "Click any place for feels like and air temperature hour by hour for 7 days",
      "Each day's coldest and hottest hour, to plan travel, work and school runs",
      "Advice for each level, from chilly to frostbite risk and from warm to heat stroke",
      "Saved places warn you of severe cold and dangerous heat in the week ahead",
    ],
    faq: [
      ["How cold is it in Gilgit, Skardu or Murree today?", "Open the map with the cold and heat layer on (it is on by default on this page) and click the town. You get the air temperature and how cold it feels with the wind now, and the next 7 days hour by hour."],
      ["What is wind chill?", "Wind strips heat from exposed skin, so a windy day feels colder than the thermometer says. At a feels-like temperature of minus 10 °C or lower exposed skin can get frostbite with long exposure; at minus 28 °C it can freeze in 10 to 30 minutes."],
      ["What is the heat index?", "Humid air slows the cooling of sweat, so a humid day feels hotter than the air temperature. At a feels-like temperature of 39 °C or more heat exhaustion and heat stroke become likely with long exposure or hard work."],
      ["How do I stay safe in a cold wave?", "Wear layers, a hat and gloves, keep babies and older people warm at night, and keep rooms ventilated: gas heaters and charcoal in a closed room cause carbon monoxide poisoning, a common winter death in Pakistan."],
      ["How accurate is it?", "The values come from weather models through Open-Meteo for the open air at the nearest grid point. Valleys, rooftops and rooms can be colder or hotter; follow your national weather service's warnings."],
    ],
    preset: { feelsOn: true },
  },
  {
    slug: "fog-map",
    title: "Fog Map & Visibility Forecast Today | Earthsift",
    description: "Free live fog map: visibility now at 476 cities, the foggy hours of the next 3 days anywhere, and what dense fog means for motorways and flights.",
    h1: "Fog map and visibility forecast",
    intro: "See where fog lies now and when it will form and lift. Visibility comes from the weather models through Open-Meteo, graded on the India Meteorological Department's fog scale, for every winter of fog on the plains of Pakistan and North India, and anywhere else.",
    points: [
      "Fog now at 476 major cities on the globe, thickest first",
      "Click any place for its visibility now and hour by hour for 3 days",
      "Each foggy spell: when it starts, when it lifts and how thick it gets",
      "Plain advice for drivers at each level of fog, and the hours as CSV",
      "Saved places warn you of dense fog in the next two days",
    ],
    faq: [
      ["Is there fog on the motorway today?", "Open the map with the fog layer on (it is on by default on this page) and click the motorway or the nearest town. You get the visibility now and the foggy hours of the next 3 days. Motorway police close sections in dense fog, so check their updates before you leave."],
      ["When does the fog lift?", "The card lists each foggy spell with the hour it starts and the hour visibility rises above 1 km again. Winter fog on the plains usually forms after midnight and lifts by late morning, but on the worst days it can last all day."],
      ["What counts as dense fog?", "On the India Meteorological Department's scale, visibility under 50 m is very dense fog, 50 to 199 m dense, 200 to 499 m moderate and 500 to 999 m shallow fog."],
      ["Why are Punjab and North India so foggy in winter?", "Long clear nights cool moist air over the irrigated plains until it condenses near the ground, and smoke and dust particles help the droplets form, so smog and fog often come together from December to February."],
      ["How accurate is it?", "The visibility is modelled, through Open-Meteo. Fog forms and clears over a few hundred metres, so the forecast is a guide to the night and morning ahead, not a guarantee for one road."],
    ],
    preset: { fogOn: true },
  },
  {
    slug: "river-flow-forecast",
    title: "River Flow Forecast & Flood Watch, Indus | Earthsift",
    description: "Free river flow map: today's flow in the Indus, Ganges and 60 large rivers against their usual level, a 30-day GloFAS forecast, and flood-peak warnings.",
    h1: "River flow forecast and flood watch",
    intro: "See how high the world's large rivers are running today and where they are heading. Each river's flow comes from the GloFAS flood model of the Copernicus Emergency Management Service, compared with what is usual for that week of the year since 1997 and with the river's typical yearly flood peak.",
    points: [
      "About 60 large rivers on the globe, coloured from below usual to heading for a flood peak; 14 points on the Indus and its tributaries",
      "Click near any river in the world for its flow today, the usual range for the week and the 30-day forecast",
      "A plain warning when the forecast reaches the river's typical yearly flood peak",
      "Highest flow on record since 1997, and the numbers as CSV",
      "Saved places warn you when their river is forecast to rise to its yearly peak",
    ],
    faq: [
      ["What is the water level of the Indus today?", "Open the map with the rivers layer on (it is on by default on this page) and click the Indus at Tarbela, Kalabagh, Chashma, Taunsa, Guddu, Sukkur or Kotri. You get the modelled flow today in cubic metres a second, whether it is usual for the time of year, and the next 30 days."],
      ["Is a flood coming on my river?", "The card says whether the 30-day forecast reaches the river's typical yearly peak, roughly the flow it reaches every other year, and whether only the wettest forecast runs do. It is a sign to watch, not an official warning; in Pakistan follow the Flood Forecasting Division and the NDMA."],
      ["Where does the data come from?", "From the Global Flood Awareness System (GloFAS v4) of the Copernicus Emergency Management Service, through Open-Meteo, on a grid about 5 km across. It is a model, not a gauge reading, so it can differ from the river level measured at a barrage."],
      ["What does cubic metres a second mean?", "How much water passes a point each second. One cubic metre is a thousand litres. The Indus at Sukkur carries a few thousand in winter and passed about 30,000 in the great flood of 2010."],
    ],
    preset: { riversOn: true },
  },
  {
    slug: "rain-map",
    title: "Live Rain Map of the World, Past 3 Hours | Earthsift",
    description: "Free live global rain and snow map from NASA GPM IMERG satellite precipitation, animated over the past 3 hours on a 3D globe.",
    h1: "Live rain map of the world",
    intro: "See where it is raining or snowing now, anywhere on Earth, including over oceans and places without weather radar. NASA's GPM IMERG estimates precipitation every half hour from a fleet of satellites.",
    points: ["Rain and snow over the past 3 hours, animated", "Global coverage, about 10 km", "Combine with clouds and wind"],
    preset: { rainOn: true },
  },
  {
    slug: "cloud-map",
    title: "Live Cloud Map, Past 24 Hours Animated | Earthsift",
    description: "Free animated cloud map of the whole Earth from EUMETSAT infrared satellite imagery, the past 24 hours on a 3D globe.",
    h1: "Live cloud map of the world",
    intro: "Watch clouds move across the planet over the past day. EUMETSAT's infrared world cloud map, built from geostationary weather satellites, plays as a smooth animation on the globe.",
    points: ["Clouds over the past 24 hours, animated", "Infrared, so it works day and night", "Add rain and wind to follow storms"],
    preset: { cloudsOn: true },
  },
  {
    slug: "earthquake-map",
    title: "Earthquake Map, Past 7 Days, Live | Earthsift",
    description: "Free live earthquake map: every M4.5+ earthquake of the past week from USGS, replayed in order, with people living nearby and tsunami flags.",
    h1: "Live earthquake map",
    intro: "Where has the ground shaken this week? Every earthquake of magnitude 4.5 and above from the USGS, on a 3D globe. Replay the week in the order they struck, and click one for depth, PAGER alert and how many people live nearby.",
    points: ["M4.5+ earthquakes of the past 7 days from USGS", "Replay the week in about 15 seconds", "People within 100 km from GHS-POP population data"],
    preset: { mode: "live", quakesOn: true },
  },
  {
    slug: "wildfire-map",
    title: "Live Wildfire Map, Active Fires from NASA | Earthsift",
    description: "Free live wildfire map: active fires detected by NASA FIRMS satellites, fire danger forecasts and people near each fire, on a 3D globe.",
    h1: "Live wildfire map",
    intro: "See where fires are burning now. NASA FIRMS detects active fires with the VIIRS instrument on NOAA-20 at 375 m; Earthsift maps them with fire danger forecasts, smoke and the number of people nearby.",
    points: ["Active fires detected by satellite yesterday", "Fire danger forecast from GWIS", "Burn severity analysis for any area with Sentinel-2"],
    preset: { mode: "live", hazardLayers: ["fires"] },
  },
  {
    slug: "flood-map",
    title: "Free Flood Map from Sentinel-1 Radar | Earthsift",
    description: "Map floods anywhere for free with Sentinel-1 radar that sees through cloud, plus river flood forecasts and people affected. In your browser, no account.",
    h1: "Free flood mapping with Sentinel-1 radar",
    intro: "Map where floodwater is, even under cloud. Earthsift compares Sentinel-1 radar images before and during a flood, shows land cover under the water and estimates how many people live in the flooded area.",
    points: ["Flood extent from Sentinel-1 radar, before and after", "GloFAS river flood forecasts and observed floods", "People affected from GHS-POP population data"],
    preset: { mode: "floods" },
  },
  {
    slug: "satellite-tracker",
    title: "Landsat and Sentinel Satellite Tracker, Live | Earthsift",
    description: "Track Landsat 8 and 9, Sentinel-1 and Sentinel-2 live with orbits, and see when each next passes over any place. Free, in your browser.",
    h1: "Live Landsat and Sentinel satellite tracker",
    intro: "Where are the Earth-observation satellites right now? Landsat 8 and 9, Sentinel-2A, 2B and 2C and Sentinel-1A and 1C at their true height, with the next 90 minutes of orbit, from CelesTrak.",
    points: ["Live positions and orbits", "Next passes over any area you open", "Day and night shading"],
    preset: { satellitesOn: true },
  },
  {
    slug: "population-density-map",
    title: "Population Density Map of the World | Earthsift",
    description: "Free world population density map from NASA SEDAC, and a people count for any area you draw from GHS-POP, checked against World Bank figures.",
    h1: "World population density map",
    intro: "How many people live here? The population density map from NASA SEDAC's Gridded Population of the World, and a count of people inside any area you draw, from the European Commission's GHS-POP.",
    points: ["Population density worldwide, about 1 km", "People count for any area or district", "Checked against World Bank country totals"],
    preset: { populationOn: true },
  },
  {
    slug: "carbon-stock-calculator",
    title: "Free Carbon Stock Calculator: Biomass and Soil | Earthsift",
    description: "Estimate carbon stored in plants and soil for any area, with uncertainty ranges and a chart, from Harmonized Global Biomass and SoilGrids. Free, no account.",
    h1: "Free carbon stock calculator for any area",
    intro: "How much carbon does this land hold? Ask Sentri, the Earthsift assistant, for any place: carbon in plants above and below ground from Harmonized Global Biomass, and in the top 30 cm of soil from SoilGrids 2.0, each with its uncertainty and the CO2 equivalent.",
    points: ["Biomass carbon with the published uncertainty", "Soil organic carbon to 30 cm with its 5% to 95% range", "Chart with error bars, ready for a paper as SVG or 300 dpi PNG"],
    preset: { agentOpen: true },
  },
  {
    slug: "land-cover-map",
    title: "Land Use and Land Cover (LULC) Map, Free | Earthsift",
    description: "Free land use and land cover statistics for any area: hectares of trees, cropland, built-up and water from ESA WorldCover at 10 m, on a 3D globe.",
    h1: "Land use and land cover (LULC) for any area",
    intro: "What is this land used for? Earthsift reads ESA WorldCover 2021 at 10 m for any area and gives the hectares and share of each class, drawn on the map, with a chart you can save for a report.",
    points: ["Hectares and share of trees, cropland, built-up, water and more", "Map overlay and a publication-ready chart", "Classify your own land cover with training samples and an accuracy assessment"],
    preset: { agentOpen: true },
  },
  {
    slug: "satellite-time-lapse",
    title: "Satellite Time-Lapse Maker, Landsat Since 1985 | Earthsift",
    description: "Make a free satellite time-lapse video of any place from Landsat (1985 on) or Sentinel-2 imagery, in your browser, with years and sources stamped on each frame.",
    h1: "Make a satellite time-lapse of any place",
    intro: "Watch a city grow, a lake shrink or a river move. Earthsift steps through up to 21 years of Landsat or Sentinel-2 imagery for the view you choose and records a video in your browser, each frame stamped with its year and source.",
    points: ["Landsat from 1985, Sentinel-2 from 2017", "Each frame taken only once its imagery has fully loaded", "MP4 recorded on your own computer, nothing uploaded"],
    preset: { agentOpen: true },
  },
];

/** The topic a page path ends in, if any: "/earthsift/wind-map/" gives the wind map. */
export function topicForPath(path: string): Topic | null {
  const slug = path.replace(/\/+$/, "").split("/").pop();
  return TOPICS.find((t) => t.slug === slug) ?? null;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Links to every topic page, so search engines can follow them from the loading text. */
export function topicLinks(current?: string): string {
  const items = TOPICS.filter((t) => t.slug !== current).map((t) => `<li><a style="color: #a3b18a" href="${SITE}${t.slug}/">${esc(t.h1)}</a></li>`);
  return `<h2 style="color: #fff; font-size: 17px">More free maps</h2><ul>${items.join("")}</ul>`;
}

/** The built index.html rewritten for one topic: its own title, description, canonical URL and loading text. */
export function topicPage(html: string, t: Topic): string {
  const url = `${SITE}${t.slug}/`;
  const replace = (s: string, pattern: RegExp, value: string) => {
    if (!pattern.test(s)) throw new Error(`topic page: ${pattern} not found in index.html`);
    return s.replace(pattern, value);
  };
  let out = html;
  out = replace(out, /<title>[^<]*<\/title>/, `<title>${esc(t.title)}</title>`);
  out = replace(out, /(<meta name="description" content=")[^"]*/, `$1${esc(t.description)}`);
  out = replace(out, /(<link rel="canonical" href=")[^"]*/, `$1${url}`);
  out = replace(out, /(<meta property="og:title" content=")[^"]*/, `$1${esc(t.title)}`);
  out = replace(out, /(<meta property="og:description" content=")[^"]*/, `$1${esc(t.description)}`);
  out = replace(out, /(<meta property="og:url" content=")[^"]*/, `$1${url}`);
  out = replace(out, /(<main[^>]*>)[\s\S]*?(<\/main>)/, `$1<h1 style="color: #fff; font-size: 24px">${esc(t.h1)}</h1><p>${esc(t.intro)}</p><ul>${t.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>${faqHtml(t)}<p>Free and open source, from Earthsift. Loading the globe… it needs JavaScript and WebGL. <a style="color: #a3b18a" href="${SITE}">Earthsift home</a></p>${topicLinks(t.slug)}$2`);
  return out;
}

/** The questions as text a reader can see, and as FAQPage data; empty for a topic without them. */
function faqHtml(t: Topic): string {
  if (!t.faq?.length) return "";
  const data = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: t.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  return `<h2 style="color: #fff; font-size: 17px">Questions</h2>${t.faq.map(([q, a]) => `<h3 style="color: #fff; font-size: 14px">${esc(q)}</h3><p>${esc(a)}</p>`).join("")}<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;
}

/** sitemap.xml for the home page and every topic page. */
export function sitemap(date: string): string {
  const urls = [SITE, ...TOPICS.map((t) => `${SITE}${t.slug}/`)];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u}</loc><lastmod>${date}</lastmod></url>`).join("\n")}\n</urlset>\n`;
}
