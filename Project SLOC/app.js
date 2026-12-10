(() => {
  const HOME = { lat: 33.91033, lng: -117.85622 };

  let places = [];
  let units = {};

  const placeEmoji = { fire: "🚒", hospital: "🏥", police: "🚓" };

  const viewNames = {
    live: "Live map",
    runs: "Active runs",
    destinations: "Destinations",
    units: "Units",
    dispatch: "Dispatch",
    alerts: "Alerts",
    "en-route": "En route",
    "on-scene": "On scene",
    available: "Available",
    stations: "Fire stations",
    hospitals: "Hospitals",
    police: "Police",
    reports: "Reports",
    history: "History",
    features: "Features",
    help: "Help",
    settings: "Settings",
  };

  const pageTitles = {
    units: "Units",
    destinations: "Destinations",
    dispatch: "Dispatch",
    history: "History",
    features: "Features",
    stations: "Stations",
    help: "Help",
    settings: "Settings",
  };

  // Add each new feature at the top. submitted is when it was asked for.
  const FEATURES = [
    {
      name: "No lateral scroll",
      submitted: "2026-12-10T06:46:00Z",
      summary: "Page width is locked to the viewport so the board no longer scrolls sideways on desktop or mobile.",
    },
    {
      name: "GitHub feature workflow",
      submitted: "2026-12-10T06:43:00Z",
      summary: "All work stays in the GitHub repo. Every feature change is pushed there and logged on this Features page.",
    },
    {
      name: "Leaflet map API pack",
      submitted: "2026-12-10T06:36:00Z",
      summary: "Map, markers, UI overlays, raster, vector, groups, controls, basic types, CRS, utilities, and base classes are all available from the map toolbar and this Features list.",
    },
    {
      name: "Map",
      submitted: "2026-12-10T06:36:00Z",
      summary: "Leaflet Map creation, options, events, state getters/setters, layers, geolocation, conversion methods, panes, and option types.",
    },
    {
      name: "Markers",
      submitted: "2026-12-10T06:36:00Z",
      summary: "Toolbar Marker and DivIcon tools place Marker, Icon, DefaultIcon, and DivIcon samples on the live map.",
    },
    {
      name: "UI layers",
      submitted: "2026-12-10T06:36:00Z",
      summary: "Popup and Tooltip tools open DivOverlay samples at the map center.",
    },
    {
      name: "Raster layers",
      submitted: "2026-12-10T06:36:00Z",
      summary: "TileLayer, WMS, ImageOverlay, VideoOverlay, and SVGOverlay are on the toolbar. Aerial swaps GridLayer/TileLayer bases.",
    },
    {
      name: "Vector layers",
      submitted: "2026-12-10T06:36:00Z",
      summary: "Line, Polygon, Rect, Circle, and Dot draw Path, Polyline, Polygon, Rectangle, Circle, and CircleMarker samples (SVG/Canvas renderer).",
    },
    {
      name: "Other layers",
      submitted: "2026-12-10T06:36:00Z",
      summary: "Group and GeoJSON tools place LayerGroup, FeatureGroup, and GeoJSON samples.",
    },
    {
      name: "Controls",
      submitted: "2026-12-10T06:36:00Z",
      summary: "Scale, Layers, and Full toggle Scale, Layers, Zoom, Attribution, and Fullscreen controls.",
    },
    {
      name: "Basic types",
      submitted: "2026-12-10T06:36:00Z",
      summary: "Fleet and CRS tools use LatLng, LatLngBounds, Point, and Bounds conversions.",
    },
    {
      name: "Coordinate systems",
      submitted: "2026-12-10T06:36:00Z",
      summary: "CRS tool reports the map CRS, projection, and transformation values (EarthCRS / ProjectedCRS family).",
    },
    {
      name: "Utility",
      submitted: "2026-12-10T06:36:00Z",
      summary: "Util tool shows Util helpers; measure uses LineUtil/PolyUtil style distance math; DomEvent/DomUtil/Draggable stay under Leaflet.",
    },
    {
      name: "Base classes",
      submitted: "2026-12-10T06:36:00Z",
      summary: "Class, Evented, Event objects, Layer, Interactive layer, Handler, and BlanketOverlay-style overlays back every toolbar sample.",
    },
    {
      name: "Features",
      submitted: "2026-12-10T05:33:00Z",
      summary: "Lists every feature with the date and time it was submitted, so you can look back and then keep going.",
    },
    {
      name: "Closest places",
      submitted: "2026-12-10T05:17:00Z",
      summary: "Right-click also finds the closest hospital, police station, and fire station.",
    },
    {
      name: "Map toolbar",
      submitted: "2026-12-10T05:11:00Z",
      summary: "You, Fleet, Home, Measure, Aerial, Copy, Clear, and the full Leaflet API tool groups sit on the map.",
    },
    {
      name: "ZIP search",
      submitted: "2026-12-10T05:10:00Z",
      summary: "Type a ZIP code and that area highlights on the map.",
    },
    {
      name: "Closest units",
      submitted: "2026-12-10T05:08:00Z",
      summary: "Right-click the map to find the closest available ambulance, police unit, or fire engine.",
    },
    {
      name: "Unit panel",
      submitted: "2026-12-10T04:50:00Z",
      summary: "A unit opens a side panel with the live camera, destination, coordinates, station, and how long the red lights have been on.",
    },
    {
      name: "Side menu",
      submitted: "2026-12-10T04:46:00Z",
      summary: "The left menu lists the views, places, and fleet.",
    },
    {
      name: "Bottom menu",
      submitted: "2026-12-10T04:44:00Z",
      summary: "Home, Units, Destinations, Dispatch, History, Stations, Help, and Settings each open their own page.",
    },
    {
      name: "Live map",
      submitted: "2026-12-09T01:31:00Z",
      summary: "The main screen tracks emergency vehicles and where they are headed.",
    },
  ];

  const kindNames = { hospital: "Hospitals", police: "Police", fire: "Fire stations" };
  const kindOrder = ["hospital", "police", "fire"];

  const UNIT_INFO = {
    "battalion-1": { station: "Brea Station 1", agency: "Brea Fire", crew: "1 chief", type: "Battalion chief", radio: "Command 1" },
    "chief-1": { station: "Brea Station 1", agency: "Brea Fire", crew: "1 chief", type: "Fire chief", radio: "Command 1" },
    "engine-1": { station: "Brea Station 1", agency: "Brea Fire", crew: "4 firefighters", type: "Type 1 engine", radio: "Tac 2" },
    "engine-2": { station: "Brea Station 2", agency: "Brea Fire", crew: "4 firefighters", type: "Type 1 engine", radio: "Tac 2" },
    "engine-3": { station: "Brea Station 3", agency: "Brea Fire", crew: "4 firefighters", type: "Type 1 engine", radio: "Tac 2" },
    "engine-4": { station: "Brea Station 4", agency: "Brea Fire", crew: "4 firefighters", type: "Type 1 engine", radio: "Tac 2" },
    "engine-7": { station: "Placentia Station 2", agency: "Placentia Fire", crew: "4 firefighters", type: "Type 1 engine", radio: "Tac 4" },
    "engine-10": { station: "Yorba Linda Station 10", agency: "Yorba Linda Fire", crew: "4 firefighters", type: "Type 1 engine", radio: "Tac 5" },
    "medic-12": { station: "Placentia Station 1", agency: "Placentia Fire", crew: "2 paramedics", type: "Medic unit", radio: "Tac 4" },
    "medic-3": { station: "Placentia Station 2", agency: "Placentia Fire", crew: "2 paramedics", type: "Medic unit", radio: "Tac 4" },
    "ambulance-7": { station: "Placentia Station 2", agency: "Placentia Fire", crew: "2 people", type: "Ambulance", radio: "Tac 4" },
    "ladder-2": { station: "Placentia Station 2", agency: "Placentia Fire", crew: "4 firefighters", type: "Truck", radio: "Tac 4" },
    "rescue-2": { station: "Placentia Station 1", agency: "Placentia Fire", crew: "4 firefighters", type: "Rescue", radio: "Tac 4" },
    "hazmat-1": { station: "Brea Station 3", agency: "Brea Fire", crew: "3 specialists", type: "Hazmat", radio: "Tac 2" },
    "tanker-5": { station: "Brea Station 4", agency: "Brea Fire", crew: "2 firefighters", type: "Tanker", radio: "Tac 2" },
    "patrol-3": { station: "Brea Police", agency: "Brea Police Department", crew: "2 officers", type: "Patrol unit", radio: "PD Main" },
  };

  const LIGHTS_SEED_MS = {
    "engine-7": 6.5 * 60 * 1000,
    "medic-3": 3.2 * 60 * 1000,
    "chief-1": 11 * 60 * 1000,
    "rescue-2": 18 * 60 * 1000,
  };

  function loadSettings() {
    const defaults = { locateOnOpen: true, showUnits: true };
    try {
      const saved = JSON.parse(localStorage.getItem("sloc-settings") || "{}");
      return {
        locateOnOpen: saved.locateOnOpen !== false,
        showUnits: saved.showUnits !== false,
      };
    } catch (error) {
      return defaults;
    }
  }

  let settings = loadSettings();

  function saveSettings() {
    localStorage.setItem("sloc-settings", JSON.stringify(settings));
  }

  const menuLinks = [...document.querySelectorAll("[data-view]")];
  const vehicleButtons = [...document.querySelectorAll("#menu-list [data-vehicle]")];
  const menuEmpty = document.getElementById("menu-empty");
  const searchForm = document.getElementById("search-form");
  const searchInput = document.getElementById("search");
  const browseButton = document.getElementById("browse");
  const sidemenu = document.getElementById("sidemenu");
  const mapCard = document.getElementById("map-card");
  const locateButton = document.getElementById("locate");
  const display = document.getElementById("display");
  const sheet = document.getElementById("sheet");
  const unitPanel = document.getElementById("unit-panel");
  const unitPanelName = document.getElementById("unit-panel-name");
  const unitPanelType = document.getElementById("unit-panel-type");
  const unitPanelStatus = document.getElementById("unit-panel-status");
  const unitFacts = document.getElementById("unit-facts");
  const unitCamCaption = document.getElementById("unit-cam-caption");
  const unitCamOsd = document.getElementById("unit-cam-osd");
  const unitPanelClose = document.getElementById("unit-panel-close");

  const map = L.map("map", {
    scrollWheelZoom: true,
    wheelPxPerZoomLevel: 80,
  }).setView([HOME.lat, HOME.lng], 13);

  const streetLayer = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap",
  }).addTo(map);

  const aerialLayer = L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    {
      maxZoom: 19,
      attribution: "Tiles &copy; Esri",
    }
  );

  map.scrollWheelZoom.enable();

  let activeView = "live";
  let activePage = "";
  let pageSig = "";
  let dispatchPick = { unitId: "", destId: "" };
  let selectedVehicleId = "";
  let panelUnitId = "";
  let factSignature = "";
  let camMap = null;
  const factValues = {};
  const lightsSeen = {};
  const motion = {};
  let playHint = "Loading the board from the server…";
  let boardReady = false;
  let boardError = "";
  let runLog = [];
  const destMarkers = {};
  const placeMarkers = [];
  const unitMarkers = {};
  let watchId = null;
  let hasCentered = false;
  let recenterOnFix = false;
  let zipLayer = null;
  let zipToken = 0;
  let zipShown = "";
  let zipNote = "";
  let locationState = {
    status: settings.locateOnOpen ? "pending" : "fallback",
    lat: HOME.lat,
    lng: HOME.lng,
    accuracy: null,
    message: settings.locateOnOpen ? "Asking for your location…" : "Location is off.",
    detail: settings.locateOnOpen
      ? "Allow location and the blue dot will sit on you. Scroll to zoom."
      : "Turn it on in Settings, or press Use my location.",
  };

  const youMarker = L.marker([HOME.lat, HOME.lng], {
    icon: L.divIcon({
      className: "you-pin",
      html: '<span class="you-dot"></span>',
      iconSize: [14, 14],
      iconAnchor: [7, 7],
    }),
    zIndexOffset: 1000,
    interactive: false,
  });

  function buildBoard() {
    places.forEach((place) => {
      const marker = L.marker([place.lat, place.lng], {
        icon: L.divIcon({
          className: "emoji-pin",
          html: `<span class="emoji-pin-glyph">${placeEmoji[place.kind]}</span>`,
          iconSize: [28, 28],
          iconAnchor: [14, 26],
        }),
        title: place.name,
      });
      marker.bindPopup(`<strong>${place.name}</strong><br>${place.place}`);
      marker.on("click", (event) => {
        if (event.originalEvent) L.DomEvent.stop(event.originalEvent);
        if (measuring) {
          onMeasureClick(event.latlng);
          return;
        }
        if (selectedVehicleId) {
          sendUnit(selectedVehicleId, place.lat, place.lng, place.name);
          return;
        }
        const view = place.kind === "fire" ? "stations" : place.kind === "hospital" ? "hospitals" : "police";
        setView(view);
        map.panTo([place.lat, place.lng]);
      });
      bindPointerTarget(marker);
      placeMarkers.push({ place, marker });
    });

    Object.entries(units).forEach(([id, unit]) => {
      const marker = L.marker([unit.lat, unit.lng], {
        icon: unitIcon(unit, false),
        title: unit.name,
      });
      marker.on("click", (event) => {
        if (event.originalEvent) L.DomEvent.stop(event.originalEvent);
        if (measuring) {
          onMeasureClick(event.latlng);
          return;
        }
        selectVehicle(id);
      });
      bindPointerTarget(marker);
      unitMarkers[id] = marker;
    });
    boardReady = true;
  }

  document.querySelectorAll("[data-view], [data-page]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      if (link.dataset.page) openPage(link.dataset.page);
      else if (link.dataset.view) setView(link.dataset.view);
    });
  });

  document.querySelectorAll("[data-note]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      locationState = { ...locationState, note: link.dataset.note };
      render();
    });
  });

  vehicleButtons.forEach((button) => {
    button.addEventListener("click", () => selectVehicle(button.dataset.vehicle));
  });

  searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (zipFromQuery(searchInput.value)) {
      highlightZip(zipFromQuery(searchInput.value), true);
      return;
    }
    const first = [...document.querySelectorAll("#menu-list a, #menu-list .vehicle")].find(
      (item) => !item.hidden
    );
    if (first) first.click();
  });

  searchInput.addEventListener("input", applySearch);

  browseButton.addEventListener("click", () => {
    sidemenu.classList.toggle("is-collapsed");
    if (!sidemenu.classList.contains("is-collapsed")) {
      sidemenu.querySelector("a:not([hidden]), button:not([hidden])")?.focus();
    }
  });

  locateButton.addEventListener("click", () => {
    recenterOnFix = true;
    askForLocation();
  });

  map.on("click", (event) => {
    closePointerMenu();
    if (measuring) {
      onMeasureClick(event.latlng);
      return;
    }
    if (!selectedVehicleId) {
      playHint = "Pick a unit under Fleet, then click the map to send it.";
      render();
      return;
    }
    sendUnit(selectedVehicleId, event.latlng.lat, event.latlng.lng, "Dropped pin");
  });

  const mapTools = document.getElementById("map-tools");
  const measureLayer = L.layerGroup().addTo(map);
  const demoLayer = L.featureGroup().addTo(map);
  let measuring = false;
  let measureStart = null;
  let measureLine = null;
  let lastMeasureText = "";
  let aerialOn = false;
  let wmsOn = false;
  let scaleOn = false;
  let layersOn = false;
  let scaleControl = null;
  let layersControl = null;
  let wmsLayer = null;
  let mapFullscreen = false;

  const wmsSource = L.tileLayer.wms("https://ahocevar.com/geoserver/wms", {
    layers: "ne:ne",
    format: "image/png",
    transparent: true,
    attribution: "GeoServer demo WMS",
    opacity: 0.45,
  });

  mapTools.addEventListener("click", (event) => {
    const button = event.target.closest("[data-tool]");
    if (!button) return;
    const tool = button.dataset.tool;
    if (tool === "you") showYou();
    else if (tool === "fleet") showFleet();
    else if (tool === "home") showHome();
    else if (tool === "measure") {
      if (measuring) {
        exitMeasureMode(true);
        playHint = "Measure is off.";
        render();
      } else startMeasure();
    } else if (tool === "aerial") toggleAerial(button);
    else if (tool === "copy") copyMapPoint();
    else if (tool === "clear") clearMapDrawings();
    else if (tool === "marker") placeDemoMarker();
    else if (tool === "divicon") placeDemoDivIcon();
    else if (tool === "popup") placeDemoPopup();
    else if (tool === "tooltip") placeDemoTooltip();
    else if (tool === "polyline") placeDemoPolyline();
    else if (tool === "polygon") placeDemoPolygon();
    else if (tool === "rectangle") placeDemoRectangle();
    else if (tool === "circle") placeDemoCircle();
    else if (tool === "circlemarker") placeDemoCircleMarker();
    else if (tool === "image") placeDemoImageOverlay();
    else if (tool === "video") placeDemoVideoOverlay();
    else if (tool === "svg") placeDemoSvgOverlay();
    else if (tool === "wms") toggleWms(button);
    else if (tool === "geojson") placeDemoGeoJson();
    else if (tool === "group") placeDemoGroups();
    else if (tool === "scale") toggleScale(button);
    else if (tool === "layers") toggleLayersControl(button);
    else if (tool === "fullscreen") toggleMapFullscreen();
    else if (tool === "panes") showPanes();
    else if (tool === "crs") showCrs();
    else if (tool === "util") showUtil();
  });

  function demoCenter(offsetLat = 0, offsetLng = 0) {
    const center = map.getCenter();
    return L.latLng(center.lat + offsetLat, center.lng + offsetLng);
  }

  function demoHint(message) {
    if (activePage) setView("live");
    playHint = message;
    render();
  }

  function placeDemoMarker() {
    const mark = L.marker(demoCenter(0.004, -0.004), {
      title: "DefaultIcon marker",
      riseOnHover: true,
    }).bindPopup("<strong>Marker</strong><br>Icon / DefaultIcon sample.");
    demoLayer.addLayer(mark);
    mark.openPopup();
    demoHint("Marker with DefaultIcon added.");
  }

  function placeDemoDivIcon() {
    const mark = L.marker(demoCenter(0.004, 0.004), {
      icon: L.divIcon({
        className: "emoji-pin",
        html: '<span class="emoji-pin-glyph">✦</span>',
        iconSize: [28, 28],
        iconAnchor: [14, 26],
      }),
      title: "DivIcon marker",
    }).bindTooltip("DivIcon", { permanent: false, direction: "top" });
    demoLayer.addLayer(mark);
    demoHint("DivIcon marker added.");
  }

  function placeDemoPopup() {
    const popup = L.popup({ className: "demo-popup", autoClose: false, closeOnClick: false })
      .setLatLng(demoCenter())
      .setContent("<strong>Popup</strong><br>DivOverlay sample at map center.");
    demoLayer.addLayer(popup);
    popup.openOn(map);
    demoHint("Popup opened at the map center.");
  }

  function placeDemoTooltip() {
    const tip = L.tooltip({ permanent: true, direction: "right", className: "pointer-tip" })
      .setLatLng(demoCenter(0.002, 0.002))
      .setContent("Tooltip / DivOverlay");
    demoLayer.addLayer(tip);
    demoHint("Tooltip added.");
  }

  function placeDemoPolyline() {
    const c = demoCenter();
    const line = L.polyline(
      [
        [c.lat - 0.006, c.lng - 0.008],
        [c.lat, c.lng],
        [c.lat + 0.005, c.lng + 0.007],
      ],
      { color: "#14632c", weight: 4 }
    ).bindPopup("Polyline / Path");
    demoLayer.addLayer(line);
    demoHint("Polyline added.");
  }

  function placeDemoPolygon() {
    const c = demoCenter(-0.003, 0.006);
    const poly = L.polygon(
      [
        [c.lat + 0.004, c.lng - 0.004],
        [c.lat + 0.004, c.lng + 0.004],
        [c.lat - 0.003, c.lng],
      ],
      { color: "#0b57a4", weight: 2, fillOpacity: 0.25 }
    ).bindPopup("Polygon");
    demoLayer.addLayer(poly);
    demoHint("Polygon added.");
  }

  function placeDemoRectangle() {
    const c = demoCenter(0.006, -0.006);
    const bounds = L.latLngBounds(
      [c.lat - 0.003, c.lng - 0.004],
      [c.lat + 0.003, c.lng + 0.004]
    );
    const rect = L.rectangle(bounds, {
      color: "#8a2b0e",
      weight: 2,
      fillOpacity: 0.2,
    }).bindPopup("Rectangle from LatLngBounds");
    demoLayer.addLayer(rect);
    demoHint("Rectangle added.");
  }

  function placeDemoCircle() {
    const circle = L.circle(demoCenter(-0.005, -0.005), {
      radius: 350,
      color: "#14632c",
      fillOpacity: 0.15,
    }).bindPopup("Circle (meters)");
    demoLayer.addLayer(circle);
    demoHint("Circle added.");
  }

  function placeDemoCircleMarker() {
    const dot = L.circleMarker(demoCenter(0.007, 0.001), {
      radius: 10,
      color: "#0b57a4",
      fillColor: "#7ec8ff",
      fillOpacity: 0.9,
    }).bindPopup("CircleMarker");
    demoLayer.addLayer(dot);
    demoHint("CircleMarker added.");
  }

  function placeDemoImageOverlay() {
    const c = demoCenter(-0.008, 0.002);
    const bounds = [
      [c.lat - 0.004, c.lng - 0.005],
      [c.lat + 0.004, c.lng + 0.005],
    ];
    const svg =
      "data:image/svg+xml;charset=UTF-8," +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="160"><rect width="240" height="160" fill="#14632c" opacity="0.35"/><text x="20" y="90" fill="#083018" font-size="28" font-family="sans-serif">ImageOverlay</text></svg>'
      );
    const overlay = L.imageOverlay(svg, bounds, { opacity: 0.9, interactive: true }).bindPopup(
      "ImageOverlay"
    );
    demoLayer.addLayer(overlay);
    demoHint("ImageOverlay added.");
  }

  function placeDemoVideoOverlay() {
    const c = demoCenter(0.01, 0.008);
    const bounds = [
      [c.lat - 0.0035, c.lng - 0.005],
      [c.lat + 0.0035, c.lng + 0.005],
    ];
    const overlay = L.videoOverlay(
      "https://www.mapbox.com/bites/00188/patricia_nasa.webm",
      bounds,
      { opacity: 0.85, autoplay: true, loop: true, muted: true }
    ).bindPopup("VideoOverlay");
    demoLayer.addLayer(overlay);
    demoHint("VideoOverlay added (muted loop).");
  }

  function placeDemoSvgOverlay() {
    const c = demoCenter(-0.01, -0.008);
    const bounds = L.latLngBounds(
      [c.lat - 0.003, c.lng - 0.004],
      [c.lat + 0.003, c.lng + 0.004]
    );
    const svgElement = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svgElement.setAttribute("viewBox", "0 0 200 120");
    svgElement.innerHTML =
      '<rect width="200" height="120" fill="#0b57a4" fill-opacity="0.28" stroke="#0b57a4" stroke-width="4"/><text x="18" y="70" fill="#083018" font-size="26" font-family="sans-serif">SVGOverlay</text>';
    const overlay = L.svgOverlay(svgElement, bounds, { opacity: 0.95, interactive: true }).bindPopup(
      "SVGOverlay"
    );
    demoLayer.addLayer(overlay);
    demoHint("SVGOverlay added.");
  }

  function toggleWms(button) {
    wmsOn = !wmsOn;
    if (wmsOn) {
      wmsLayer = wmsSource;
      wmsLayer.addTo(map);
      playHint = "WMS TileLayer on. Press WMS again to remove it.";
    } else if (wmsLayer) {
      map.removeLayer(wmsLayer);
      wmsLayer = null;
      playHint = "WMS TileLayer off.";
    }
    button.setAttribute("aria-pressed", wmsOn ? "true" : "false");
    render();
  }

  function placeDemoGeoJson() {
    const c = demoCenter(0.002, -0.01);
    const geo = L.geoJSON(
      {
        type: "FeatureCollection",
        features: [
          {
            type: "Feature",
            properties: { name: "GeoJSON point" },
            geometry: { type: "Point", coordinates: [c.lng, c.lat] },
          },
          {
            type: "Feature",
            properties: { name: "GeoJSON line" },
            geometry: {
              type: "LineString",
              coordinates: [
                [c.lng - 0.006, c.lat - 0.002],
                [c.lng + 0.006, c.lat + 0.003],
              ],
            },
          },
        ],
      },
      {
        style: { color: "#8a2b0e", weight: 3 },
        pointToLayer: (feature, latlng) =>
          L.circleMarker(latlng, {
            radius: 7,
            color: "#8a2b0e",
            fillColor: "#f4c7b0",
            fillOpacity: 1,
          }),
        onEachFeature: (feature, layer) => {
          layer.bindPopup(feature.properties.name || "GeoJSON");
        },
      }
    );
    demoLayer.addLayer(geo);
    demoHint("GeoJSON FeatureCollection added.");
  }

  function placeDemoGroups() {
    const c = demoCenter(-0.006, 0.01);
    const group = L.layerGroup();
    const features = L.featureGroup();
    group.addLayer(
      L.marker([c.lat, c.lng]).bindPopup("LayerGroup child")
    );
    features.addLayer(
      L.circle([c.lat + 0.003, c.lng + 0.003], {
        radius: 220,
        color: "#14632c",
        fillOpacity: 0.18,
      }).bindPopup("FeatureGroup child")
    );
    features.addLayer(
      L.polyline(
        [
          [c.lat - 0.002, c.lng - 0.003],
          [c.lat + 0.004, c.lng + 0.001],
        ],
        { color: "#14632c", dashArray: "4 4" }
      )
    );
    demoLayer.addLayer(group);
    demoLayer.addLayer(features);
    if (features.getBounds().isValid()) map.fitBounds(features.getBounds().pad(0.4));
    demoHint("LayerGroup and FeatureGroup samples added.");
  }

  function toggleScale(button) {
    scaleOn = !scaleOn;
    if (scaleOn) {
      scaleControl = L.control.scale({ metric: true, imperial: true, position: "bottomleft" }).addTo(map);
      playHint = "Scale control on.";
    } else if (scaleControl) {
      map.removeControl(scaleControl);
      scaleControl = null;
      playHint = "Scale control off.";
    }
    button.setAttribute("aria-pressed", scaleOn ? "true" : "false");
    render();
  }

  function toggleLayersControl(button) {
    layersOn = !layersOn;
    if (layersOn) {
      layersControl = L.control
        .layers(
          { Streets: streetLayer, Aerial: aerialLayer },
          {
            Demos: demoLayer,
            Measure: measureLayer,
            ...(wmsLayer ? { WMS: wmsLayer } : {}),
          },
          { collapsed: false, position: "topright" }
        )
        .addTo(map);
      playHint = "Layers control on (base maps + overlays).";
    } else if (layersControl) {
      map.removeControl(layersControl);
      layersControl = null;
      playHint = "Layers control off.";
    }
    button.setAttribute("aria-pressed", layersOn ? "true" : "false");
    render();
  }

  function toggleMapFullscreen() {
    const page = document.querySelector(".page");
    mapFullscreen = !mapFullscreen;
    page.classList.toggle("is-map-fullscreen", mapFullscreen);
    setTimeout(() => map.invalidateSize(), 50);
    demoHint(mapFullscreen ? "Fullscreen map on. Press Full again to exit." : "Fullscreen map off.");
  }

  function showPanes() {
    const names = Object.keys(map.getPanes()).sort().join(", ");
    demoHint(`Map panes: ${names}.`);
  }

  function showCrs() {
    const center = map.getCenter();
    const point = map.latLngToLayerPoint(center);
    const bounds = map.getPixelBounds();
    const crs = map.options.crs;
    demoHint(
      `CRS ${crs.code || "EPSG:3857"} · LatLng ${formatCoords(center.lat, center.lng)} · Point ${Math.round(point.x)},${Math.round(point.y)} · Bounds ${Math.round(bounds.min.x)},${Math.round(bounds.min.y)} → ${Math.round(bounds.max.x)},${Math.round(bounds.max.y)}`
    );
  }

  function showUtil() {
    const sample = L.Util.template("SLOC {name} v{version}", { name: "board", version: L.version });
    const trimmed = L.Util.trim("  leaflet util  ");
    demoHint(`${sample} · trim="${trimmed}" · Leaflet ${L.version}`);
  }

  function showYou() {
    if (activePage) setView("live");
    if (locationState.status === "live") {
      map.flyTo([locationState.lat, locationState.lng], Math.max(map.getZoom(), 15), { duration: 0.55 });
      playHint = "Centered on you.";
      render();
      return;
    }
    recenterOnFix = true;
    askForLocation();
  }

  function showFleet() {
    if (activePage) setView("live");
    const points = Object.values(units).map((unit) => [unit.lat, unit.lng]);
    if (locationState.status === "live") points.push([locationState.lat, locationState.lng]);
    if (!points.length) {
      playHint = "No units on the board yet.";
      render();
      return;
    }
    map.fitBounds(points, { padding: [56, 56], maxZoom: 15 });
    const count = Object.keys(units).length;
    playHint = count === 1 ? "1 unit in view." : `${count} units in view.`;
    render();
  }

  function showHome() {
    if (activePage) setView("live");
    map.flyTo([HOME.lat, HOME.lng], 13, { duration: 0.55 });
    playHint = "Home view.";
    render();
  }

  function toggleAerial(button) {
    aerialOn = !aerialOn;
    if (aerialOn) {
      map.removeLayer(streetLayer);
      aerialLayer.addTo(map);
      playHint = "Aerial photo. Press Aerial again for the street map.";
    } else {
      map.removeLayer(aerialLayer);
      streetLayer.addTo(map);
      playHint = "Street map.";
    }
    button.setAttribute("aria-pressed", aerialOn ? "true" : "false");
    render();
  }

  function copyMapPoint() {
    const text = lastMeasureText || formatCoords(map.getCenter().lat, map.getCenter().lng);
    const done = () => {
      playHint = `Copied ${text}`;
      render();
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => {
        playHint = text;
        render();
      });
      return;
    }
    done();
  }

  function clearMapDrawings() {
    exitMeasureMode(true);
    clearPointerSearch();
    demoLayer.clearLayers();
    if (wmsOn && wmsLayer) {
      map.removeLayer(wmsLayer);
      wmsLayer = null;
      wmsOn = false;
      const wmsButton = mapTools.querySelector('[data-tool="wms"]');
      if (wmsButton) wmsButton.setAttribute("aria-pressed", "false");
    }
    if (scaleOn && scaleControl) {
      map.removeControl(scaleControl);
      scaleControl = null;
      scaleOn = false;
      const scaleButton = mapTools.querySelector('[data-tool="scale"]');
      if (scaleButton) scaleButton.setAttribute("aria-pressed", "false");
    }
    if (layersOn && layersControl) {
      map.removeControl(layersControl);
      layersControl = null;
      layersOn = false;
      const layersButton = mapTools.querySelector('[data-tool="layers"]');
      if (layersButton) layersButton.setAttribute("aria-pressed", "false");
    }
    if (mapFullscreen) {
      mapFullscreen = false;
      document.querySelector(".page")?.classList.remove("is-map-fullscreen");
      setTimeout(() => map.invalidateSize(), 50);
    }
    const unit = selectedVehicleId && units[selectedVehicleId];
    playHint = unit
      ? `Click the map, or a station, hospital, or police marker, to send ${unit.name}.`
      : "Pick a unit under Fleet, then click the map to send it. Demo layers cleared.";
    render();
  }

  function startMeasure() {
    exitMeasureMode(true);
    measuring = true;
    mapTools.querySelector('[data-tool="measure"]').setAttribute("aria-pressed", "true");
    map.getContainer().classList.add("is-measuring");
    map.on("mousemove", onMeasureMove);
    closePointerMenu();
    playHint = "Click the start of the distance.";
    render();
  }

  function exitMeasureMode(clearArtwork) {
    measuring = false;
    measureStart = null;
    map.off("mousemove", onMeasureMove);
    map.getContainer().classList.remove("is-measuring");
    const button = mapTools.querySelector('[data-tool="measure"]');
    if (button) button.setAttribute("aria-pressed", "false");
    if (!clearArtwork) return;
    measureLayer.clearLayers();
    measureLine = null;
    lastMeasureText = "";
  }

  function onMeasureMove(event) {
    if (!measuring || !measureStart) return;
    const latlngs = [measureStart, event.latlng];
    if (!measureLine) {
      measureLine = L.polyline(latlngs, {
        color: "#14632c",
        weight: 3,
        dashArray: "6 5",
        interactive: false,
      });
      measureLayer.addLayer(measureLine);
      return;
    }
    measureLine.setLatLngs(latlngs);
  }

  function onMeasureClick(latlng) {
    if (!measureStart) {
      measureStart = latlng;
      measureLayer.addLayer(measureDot(latlng));
      playHint = "Click the end of the distance.";
      render();
      return;
    }
    const meters = haversine(measureStart.lat, measureStart.lng, latlng.lat, latlng.lng);
    const direction = compassName(bearing(measureStart.lat, measureStart.lng, latlng.lat, latlng.lng));
    const distance = formatDistance(meters);
    lastMeasureText = `${distance} ${direction} · ${formatCoords(measureStart.lat, measureStart.lng)} to ${formatCoords(latlng.lat, latlng.lng)}`;
    if (!measureLine) {
      measureLine = L.polyline([measureStart, latlng], {
        color: "#14632c",
        weight: 3,
        interactive: false,
      });
      measureLayer.addLayer(measureLine);
    } else {
      measureLine.setLatLngs([measureStart, latlng]);
      measureLine.setStyle({ dashArray: null });
    }
    measureLine.unbindTooltip();
    measureLine.bindTooltip(`${distance} ${direction}`, {
      permanent: true,
      direction: "center",
      className: "pointer-tip",
    });
    measureLayer.addLayer(measureDot(latlng));
    exitMeasureMode(false);
    playHint = `That stretch is ${distance} ${direction}.`;
    render();
  }

  function measureDot(latlng) {
    return L.circleMarker(latlng, {
      radius: 5,
      color: "#14632c",
      weight: 2,
      fillColor: "#ffffff",
      fillOpacity: 1,
      interactive: false,
    });
  }

  const pointerMenu = document.createElement("div");
  pointerMenu.className = "pointer-menu";
  pointerMenu.setAttribute("role", "menu");
  pointerMenu.innerHTML = [
    [
      ["ambulance", "Find closest available ambulance"],
      ["police", "Find closest police"],
      ["fire", "Find closest fire engine"],
      ["all", "Closest all of the above"],
    ],
    [
      ["hospital", "Find closest hospital"],
      ["police-station", "Find closest police station"],
      ["fire-station", "Find closest fire station"],
      ["all-places", "Closest all of the above"],
    ],
  ]
    .map(
      (group) =>
        `<div class="pointer-group">${group
          .map(
            ([kind, label]) =>
              `<button type="button" role="menuitem" data-find="${kind}">${label}</button>`
          )
          .join("")}</div>`
    )
    .join("");
  display.appendChild(pointerMenu);

  const pointerLayer = L.layerGroup().addTo(map);
  let pointerLatLng = null;
  const closestUnits = new Map();
  const closestPlaces = new Map();
  const FIND_COLOR = {
    ambulance: "#c45500",
    police: "#1a56c4",
    fire: "#c0392b",
    hospital: "#1b7f38",
    "police-station": "#1a56c4",
    "fire-station": "#c0392b",
  };
  const PLACE_KIND = { hospital: "hospital", "police-station": "police", "fire-station": "fire" };

  map.on("contextmenu", (event) => {
    if (event.originalEvent) L.DomEvent.preventDefault(event.originalEvent);
    openPointerMenu(event.latlng, event.originalEvent);
  });

  pointerMenu.addEventListener("click", (event) => {
    const button = event.target.closest("[data-find]");
    if (!button || !pointerLatLng) return;
    const kind = button.dataset.find;
    const point = pointerLatLng;
    closePointerMenu();
    findClosest(kind, point);
  });

  pointerMenu.addEventListener("contextmenu", (event) => event.preventDefault());

  document.addEventListener("mousedown", (event) => {
    if (!pointerMenu.classList.contains("is-open")) return;
    if (pointerMenu.contains(event.target)) return;
    if (event.button === 2) return;
    closePointerMenu();
  });

  function bindPointerTarget(marker) {
    marker.on("contextmenu", (event) => {
      if (event.originalEvent) {
        L.DomEvent.stopPropagation(event.originalEvent);
        L.DomEvent.preventDefault(event.originalEvent);
      }
      openPointerMenu(event.latlng, event.originalEvent);
    });
  }

  function openPointerMenu(latlng, mouseEvent) {
    if (!latlng || activePage) return;
    if (measuring) exitMeasureMode(true);
    pointerLatLng = latlng;
    pointerMenu.classList.add("is-open");
    const host = display.getBoundingClientRect();
    const point = mouseEvent || { clientX: host.left + host.width / 2, clientY: host.top + 80 };
    const x = point.clientX - host.left;
    const y = point.clientY - host.top;
    const width = pointerMenu.offsetWidth;
    const height = pointerMenu.offsetHeight;
    pointerMenu.style.left = `${Math.max(8, Math.min(x, host.width - width - 8))}px`;
    pointerMenu.style.top = `${Math.max(8, Math.min(y, host.height - height - 8))}px`;
  }

  function closePointerMenu() {
    pointerMenu.classList.remove("is-open");
  }

  function resourceRole(id) {
    const type = (UNIT_INFO[id] && UNIT_INFO[id].type) || "";
    if (type === "Ambulance" || type === "Medic unit") return "ambulance";
    if (type === "Patrol unit") return "police";
    if (/engine/i.test(type)) return "fire";
    return "";
  }

  function isFree(unit) {
    return unit.status === "Available" || unit.status === "At station";
  }

  function nearestResource(kind, latlng) {
    const hits = [];
    const placeKind = PLACE_KIND[kind];
    if (placeKind) {
      places
        .filter((place) => place.kind === placeKind)
        .forEach((place) => {
          hits.push({
            source: "place",
            id: place.id,
            name: place.name,
            lat: place.lat,
            lng: place.lng,
            meters: haversine(latlng.lat, latlng.lng, place.lat, place.lng),
          });
        });
    } else {
      Object.entries(units).forEach(([id, unit]) => {
        if (resourceRole(id) !== kind || !isFree(unit)) return;
        hits.push({
          source: "unit",
          id,
          name: unit.name,
          lat: unit.lat,
          lng: unit.lng,
          meters: haversine(latlng.lat, latlng.lng, unit.lat, unit.lng),
        });
      });
    }
    if (!hits.length) return null;
    hits.sort((a, b) => a.meters - b.meters);
    return hits[0];
  }

  function findClosest(which, latlng) {
    if (!boardReady) {
      playHint = "The board is still loading.";
      render();
      return;
    }
    const groups = {
      all: ["ambulance", "police", "fire"],
      "all-places": ["hospital", "police-station", "fire-station"],
    };
    const kinds = groups[which] || [which];
    showPointerResults(
      latlng,
      kinds.map((kind) => ({ kind, hit: nearestResource(kind, latlng) })),
      Boolean(groups[which])
    );
  }

  function showPointerResults(latlng, results, all) {
    pointerLayer.clearLayers();
    closestUnits.clear();
    closestPlaces.clear();

    pointerLayer.addLayer(
      L.marker([latlng.lat, latlng.lng], {
        icon: L.divIcon({
          className: "pointer-pin-wrap",
          html: '<span class="pointer-pin"><span class="pointer-pin-head"></span></span>',
          iconSize: [22, 32],
          iconAnchor: [11, 30],
        }),
        interactive: false,
        zIndexOffset: 800,
      })
    );

    const bounds = [[latlng.lat, latlng.lng]];
    const sentences = [];
    results.forEach(({ kind, hit }) => {
      if (!hit) {
        sentences.push(missingClosest(kind));
        return;
      }
      bounds.push([hit.lat, hit.lng]);
      if (hit.source === "unit") closestUnits.set(hit.id, kind);
      else closestPlaces.set(hit.id, kind);
      const away = compassName(bearing(latlng.lat, latlng.lng, hit.lat, hit.lng));
      const text = `${hit.name}, ${formatDistance(hit.meters)} ${away}`;
      const line = L.polyline(
        [
          [latlng.lat, latlng.lng],
          [hit.lat, hit.lng],
        ],
        { color: FIND_COLOR[kind], weight: 3, dashArray: "7 6", opacity: 0.95 }
      );
      line.bindTooltip(text, { permanent: true, direction: "center", className: "pointer-tip" });
      pointerLayer.addLayer(line);
      sentences.push(all ? `${closestLabel(kind)}: ${text}` : `Closest ${closestLabel(kind).toLowerCase()} is ${text}.`);
    });

    const goLive = Boolean(activePage) || activeView !== "live";
    if (goLive) setView("live");
    playHint = sentences.join(all ? " · " : " ");
    applyMarkers();
    render();
    const fit = () => {
      if (bounds.length > 1) map.fitBounds(bounds, { padding: [64, 64], maxZoom: 15 });
      else map.panTo([latlng.lat, latlng.lng]);
    };
    if (goLive) window.setTimeout(fit, 0);
    else fit();
  }

  function closestLabel(kind) {
    const labels = {
      ambulance: "Available ambulance",
      police: "Police",
      fire: "Fire engine",
      hospital: "Hospital",
      "police-station": "Police station",
      "fire-station": "Fire station",
    };
    return labels[kind] || "Place";
  }

  function missingClosest(kind) {
    const missing = {
      ambulance: "No available ambulance.",
      police: "No available police unit.",
      fire: "No available fire engine.",
      hospital: "No hospital on the board.",
      "police-station": "No police station on the board.",
      "fire-station": "No fire station on the board.",
    };
    return missing[kind] || "Nothing nearby.";
  }

  function clearPointerSearch() {
    pointerLayer.clearLayers();
    closestUnits.clear();
    closestPlaces.clear();
    applyMarkers();
  }

  function selectVehicle(id) {
    if (!units[id]) return;
    if (activePage) setView("live");
    selectedVehicleId = id;
    vehicleButtons.forEach((button) => {
      const on = button.dataset.vehicle === id;
      button.classList.toggle("is-active", on);
      button.setAttribute("aria-pressed", on ? "true" : "false");
    });
    const unit = units[id];
    playHint = `Click the map, or a station, hospital, or police marker, to send ${unit.name}.`;
    map.getContainer().classList.add("is-aiming");
    map.flyTo([unit.lat, unit.lng], Math.max(map.getZoom(), 15), { duration: 0.6 });
    map.closePopup();
    openUnitPanel(id);
    applyMarkers();
    render();
  }

  function sendUnit(id, lat, lng, label) {
    const unit = units[id];
    if (!unit) return;
    unit.status = "En route";
    unit.place = label;
    unit.dest = { lat, lng, label };
    unit.lightsOnAt = Date.now() / 1000;
    lightsSeen[id] = Date.now();
    playHint = `${unit.name} is driving to ${label}.`;
    if (activePage || activeView !== "live") setView("live");
    placeDestMarker(id);
    applyMarkers();
    render();
    fetch("/api/dispatch", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ unitId: id, lat, lng, label }),
    })
      .then((response) => {
        if (!response.ok) throw new Error("dispatch");
      })
      .catch(() => {
        playHint = "The server did not take that dispatch.";
        render();
      });
  }

  function placeDestMarker(id) {
    const unit = units[id];
    if (!unit.dest) {
      if (destMarkers[id]) {
        map.removeLayer(destMarkers[id]);
        delete destMarkers[id];
      }
      return;
    }
    if (!destMarkers[id]) {
      destMarkers[id] = L.marker([unit.dest.lat, unit.dest.lng], {
        icon: L.divIcon({
          className: "dest-pin",
          html: '<span class="dest-flag">📍</span>',
          iconSize: [20, 20],
          iconAnchor: [10, 18],
        }),
        interactive: false,
        zIndexOffset: 400,
      }).addTo(map);
    } else {
      destMarkers[id].setLatLng([unit.dest.lat, unit.dest.lng]);
      if (!map.hasLayer(destMarkers[id])) destMarkers[id].addTo(map);
    }
  }

  function syncBoard() {
    Object.entries(units).forEach(([id, unit]) => {
      const marker = unitMarkers[id];
      if (!marker) return;
      marker.setLatLng([unit.lat, unit.lng]);
      placeDestMarker(id);
      if (id === selectedVehicleId && unit.status === "On scene" && playHint.includes("driving")) {
        playHint = `${unit.name} is on scene at ${unit.place}.`;
      }
    });
    applyMarkers();
    render();
    if (activePage) renderPage(false);
  }

  function pullState() {
    return fetch("/api/state", { cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error("state");
        return response.json();
      })
      .then((data) => {
        places = data.places || [];
        units = data.units || {};
        runLog = data.history || [];
        boardError = "";
        if (!boardReady) {
          buildBoard();
          playHint = "Pick a unit under Fleet, then click the map to send it.";
          applyMarkers();
          render();
          if (activePage) renderPage(false);
          return;
        }
        syncBoard();
      });
  }

  function setView(view) {
    activePage = "";
    pageSig = "";
    sheet.hidden = true;
    display.classList.remove("is-sheet");
    map.getContainer().removeAttribute("inert");
    locateButton.hidden = false;
    activeView = viewNames[view] ? view : "live";
    if (locationState.note) locationState = { ...locationState, note: "" };
    markNav();
    applyMarkers();
    render();
    setTimeout(() => map.invalidateSize(), 0);
  }

  function openPage(page, pick) {
    if (!pageTitles[page]) return;
    closeUnitPanel();
    dispatchPick = {
      unitId: pick && pick.unitId ? pick.unitId : "",
      destId: pick && pick.destId ? pick.destId : "",
    };
    activePage = page;
    pageSig = "";
    sheet.hidden = false;
    display.classList.add("is-sheet");
    map.getContainer().setAttribute("inert", "");
    locateButton.hidden = true;
    markNav();
    renderPage(true);
    dispatchPick = { unitId: "", destId: "" };
  }

  function markNav() {
    menuLinks.forEach((link) => {
      const pageOn = Boolean(activePage) && link.dataset.page === activePage;
      const viewOn =
        !activePage &&
        link.dataset.view === activeView &&
        Boolean(link.closest("#menu-list")) &&
        !link.dataset.page;
      const on = pageOn || viewOn;
      link.classList.toggle("is-active", on);
      if (on) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    document.querySelectorAll(".bottom-links a").forEach((link) => {
      const on = activePage ? link.dataset.page === activePage : !link.dataset.page;
      link.classList.toggle("is-active", on);
      if (on) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    document.title = activePage ? `${pageTitles[activePage]} · Project SLOC` : "Project SLOC";
  }

  function renderPage(moveFocus) {
    if (!activePage) return;
    const nextSig = pageSignature(activePage);
    if (!moveFocus && nextSig === pageSig && sheet.childElementCount) return;
    pageSig = nextSig;
    const scroll = sheet.scrollTop;
    const held = moveFocus
      ? { unitId: dispatchPick.unitId, destId: dispatchPick.destId }
      : {
          unitId: valueOf("dispatch-unit"),
          destId: valueOf("dispatch-dest"),
        };
    sheet.replaceChildren(buildPage(activePage, held));
    sheet.scrollTop = scroll;
    if (moveFocus) document.getElementById("sheet-title")?.focus();
  }

  function pageSignature(page) {
    if (page === "help" || page === "settings" || page === "features") return page;
    if (!boardReady) return `${page}:${boardError || "loading"}`;
    const unitSig = Object.entries(units)
      .map(([id, unit]) => `${id}:${unit.status}:${unit.place}:${unit.dest ? unit.dest.label : ""}`)
      .join("|");
    if (page === "history") {
      return `${page}:${runLog.map((item) => `${item.at}:${item.kind}:${item.unitId}`).join("|")}`;
    }
    return `${page}:${unitSig}:${places.map((place) => place.id).join("|")}`;
  }

  function buildPage(page, held) {
    const wrap = pageShell(pageTitles[page]);
    if (!boardReady && page !== "help" && page !== "settings" && page !== "features") {
      wrap.append(paragraph(boardError || "Loading the board from the server…", "sheet-empty"));
      return wrap;
    }
    if (page === "units") buildUnits(wrap);
    else if (page === "destinations") buildDestinations(wrap);
    else if (page === "dispatch") buildDispatch(wrap, held);
    else if (page === "history") buildHistory(wrap);
    else if (page === "features") buildFeatures(wrap);
    else if (page === "stations") buildStations(wrap);
    else if (page === "help") buildHelp(wrap);
    else if (page === "settings") buildSettings(wrap);
    return wrap;
  }

  function buildUnits(wrap) {
    wrap.append(paragraph(boardSummary(), "sheet-lead"));
    unitRoster().forEach((group) => {
      const rows = group.ids
        .filter((id) => units[id])
        .map((id) => {
          const unit = units[id];
          return [
            unit.name,
            statusNode(unit.status),
            unit.place || "—",
            actionGroup([
              textButton("Map", () => selectVehicle(id)),
              textButton("Dispatch", () => openPage("dispatch", { unitId: id })),
            ]),
          ];
        });
      if (!rows.length) return;
      wrap.append(groupHeading(group.title), sheetTable(["Unit", "Status", "Where", ""], rows));
    });
  }

  function buildDestinations(wrap) {
    const groups = placesByKind();
    const count = groups.reduce((sum, group) => sum + group.places.length, 0);
    wrap.append(paragraph(`${count} places a unit can drive to.`, "sheet-lead"));
    groups.forEach((group) => {
      wrap.append(
        groupHeading(group.title),
        sheetTable(
          ["Place", "Address", ""],
          group.places.map((place) => [
            place.name,
            place.place,
            actionGroup([
              textButton("Map", () => showPlaceOnMap(place)),
              textButton("Dispatch", () => openPage("dispatch", { destId: place.id })),
            ]),
          ])
        )
      );
    });
  }

  function buildDispatch(wrap, held) {
    const pick = held || { unitId: "", destId: "" };
    wrap.append(paragraph("Pick a unit and a place. It leaves immediately and drives there on the map.", "sheet-lead"));
    const form = document.createElement("form");
    form.className = "filters";
    const unitSelect = document.createElement("select");
    unitSelect.id = "dispatch-unit";
    unitSelect.required = true;
    addPlaceholder(unitSelect, "Select a unit", !pick.unitId);
    unitRoster().forEach((group) => {
      const optgroup = document.createElement("optgroup");
      optgroup.label = group.title;
      group.ids.forEach((id) => {
        const unit = units[id];
        if (!unit) return;
        const option = document.createElement("option");
        option.value = id;
        option.textContent = `${unit.name} · ${unit.status}`;
        option.selected = id === pick.unitId;
        optgroup.appendChild(option);
      });
      if (optgroup.childElementCount) unitSelect.appendChild(optgroup);
    });
    const destSelect = document.createElement("select");
    destSelect.id = "dispatch-dest";
    destSelect.required = true;
    addPlaceholder(destSelect, "Select a destination", !pick.destId);
    placesByKind().forEach((group) => {
      const optgroup = document.createElement("optgroup");
      optgroup.label = group.title;
      group.places.forEach((place) => {
        const option = document.createElement("option");
        option.value = place.id;
        option.textContent = place.name;
        option.selected = place.id === pick.destId;
        optgroup.appendChild(option);
      });
      destSelect.appendChild(optgroup);
    });
    const submit = document.createElement("button");
    submit.type = "submit";
    submit.className = "send-btn";
    submit.textContent = "Send unit";
    form.append(fieldWrap("Unit", unitSelect), fieldWrap("Destination", destSelect), submit);
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const place = places.find((item) => item.id === destSelect.value);
      if (!units[unitSelect.value] || !place) return;
      selectVehicle(unitSelect.value);
      sendUnit(unitSelect.value, place.lat, place.lng, place.name);
    });
    wrap.append(form);
    const runs = Object.entries(units).filter(([, unit]) => unit.status === "En route" || unit.status === "On scene");
    wrap.append(groupHeading("On a run"));
    if (!runs.length) {
      wrap.append(paragraph("No units are en route or on scene.", "sheet-empty"));
      return;
    }
    wrap.append(
      sheetTable(
        ["Unit", "Status", "Where", ""],
        runs.map(([id, unit]) => [
          unit.name,
          statusNode(unit.status),
          unit.dest && unit.dest.label ? unit.dest.label : unit.place,
          actionGroup([textButton("Map", () => selectVehicle(id))]),
        ])
      )
    );
  }

  function buildHistory(wrap) {
    wrap.append(paragraph("Dispatches and arrivals kept on this board.", "sheet-lead"));
    if (!runLog.length) {
      wrap.append(paragraph("No runs have been recorded yet. Send a unit from Dispatch and it will show up here.", "sheet-empty"));
      return;
    }
    wrap.append(
      sheetTable(
        ["When", "Event", "Unit", "Place"],
        runLog.map((item) => [
          formatWhen(item.at),
          item.kind === "arrived" ? "Arrived" : "Dispatched",
          item.unit || item.unitId,
          item.label || "—",
        ])
      )
    );
  }

  function buildFeatures(wrap) {
    const items = [...FEATURES].sort((a, b) => String(b.submitted).localeCompare(String(a.submitted)));
    wrap.append(
      paragraph(
        `${items.length} features, newest first. Each line is the date and time it was submitted, so you can look back and then keep going on this computer or another one.`,
        "sheet-lead"
      )
    );
    const list = document.createElement("ol");
    list.className = "feature-list";
    items.forEach((item) => {
      const row = document.createElement("li");
      const when = document.createElement("time");
      when.dateTime = item.submitted;
      when.textContent = formatWhen(item.submitted);
      const title = document.createElement("strong");
      title.textContent = item.name;
      const copy = document.createElement("p");
      copy.textContent = item.summary;
      row.append(when, title, copy);
      list.appendChild(row);
    });
    wrap.append(list);
  }

  function buildStations(wrap) {
    const stations = places
      .filter((place) => place.kind === "fire")
      .sort((a, b) => a.name.localeCompare(b.name));
    wrap.append(paragraph(`${stations.length} fire stations on this board.`, "sheet-lead"));
    wrap.append(textButton("Show all on the map", () => setView("stations")));
    if (!stations.length) {
      wrap.append(paragraph("No fire stations are on this board.", "sheet-empty"));
      return;
    }
    wrap.append(
      sheetTable(
        ["Station", "Address", "Units there", ""],
        stations.map((place) => {
          const crews = crewsAt(place);
          return [
            place.name,
            place.place,
            crews.length ? crews.join(", ") : "—",
            actionGroup([
              textButton("Map", () => showPlaceOnMap(place)),
              textButton("Dispatch", () => openPage("dispatch", { destId: place.id })),
            ]),
          ];
        })
      )
    );
  }

  function buildHelp(wrap) {
    const sections = [
      ["The map", "Home is the live map. The blue dot is this device. Scroll to zoom. Press Use my location if the dot is missing. The toolbar at the top left covers map state tools plus Leaflet markers, UI overlays, vector and raster layers, groups, GeoJSON, Scale, Layers, Fullscreen, panes, CRS, and Util. Right-click the map to find the closest available ambulance, police unit, or fire engine, or the closest hospital, police station, or fire station."],
      ["Sending a unit", "Pick a unit under Fleet, or open Units and choose Dispatch. Then click the map, or pick a station, hospital, or police destination. The unit drives there on the map."],
      ["These pages", "Units lists every vehicle. Destinations lists places you can send them. Dispatch sends one now. Stations lists the fire stations. History keeps each dispatch and arrival on this board. Features lists every update with the date and time it was submitted, including the Leaflet API pack."],
      ["This device", "Settings stay in this browser. The board itself is stored by Project SLOC on this device. Browse opens and closes the side menu."],
    ];
    sections.forEach(([title, copy]) => {
      const heading = document.createElement("h3");
      heading.className = "sheet-sub";
      heading.textContent = title;
      wrap.append(heading, paragraph(copy, "sheet-copy"));
    });
  }

  function buildSettings(wrap) {
    wrap.append(paragraph("These choices stay in this browser on this device.", "sheet-lead"));
    const form = document.createElement("form");
    form.addEventListener("submit", (event) => event.preventDefault());
    form.append(
      checkOption("locateOnOpen", "Ask for this device's location when the board opens."),
      checkOption("showUnits", "Show unit labels on the map.")
    );
    const actions = document.createElement("div");
    actions.className = "settings-actions";
    actions.append(
      textButton("Use my location now", () => {
        recenterOnFix = true;
        setView("live");
        askForLocation();
      }),
      textButton("Use the default settings", () => {
        settings = { locateOnOpen: true, showUnits: true };
        saveSettings();
        applyMarkers();
        sheet.replaceChildren();
        pageSig = "";
        renderPage(false);
      })
    );
    form.append(actions);
    wrap.append(form);
  }

  function checkOption(key, label) {
    const row = document.createElement("label");
    row.className = "check";
    const input = document.createElement("input");
    input.type = "checkbox";
    input.checked = Boolean(settings[key]);
    input.addEventListener("change", () => {
      settings = { ...settings, [key]: input.checked };
      saveSettings();
      if (key === "showUnits") applyMarkers();
    });
    const text = document.createElement("span");
    text.textContent = label;
    row.append(input, text);
    return row;
  }

  function showPlaceOnMap(place) {
    const view = place.kind === "fire" ? "stations" : place.kind === "hospital" ? "hospitals" : place.kind === "police" ? "police" : "live";
    setView(view);
    map.flyTo([place.lat, place.lng], Math.max(map.getZoom(), 15), { duration: 0.6 });
    const found = placeMarkers.find((item) => item.place.id === place.id);
    if (found) found.marker.openPopup();
  }

  function boardSummary() {
    const list = Object.values(units);
    const count = (status) => list.filter((unit) => unit.status === status).length;
    const parts = [
      [count("En route"), "en route"],
      [count("On scene"), "on scene"],
      [count("Staging"), "staging"],
      [count("Available"), "available"],
      [count("At station"), "at a station"],
    ]
      .filter(([total]) => total > 0)
      .map(([total, label]) => `${total} ${label}`);
    return `${list.length} units. ${parts.join(", ")}.`;
  }

  function unitRoster() {
    const fleet = [...document.querySelectorAll("#menu-list .menu-group")].find((group) => {
      const title = group.querySelector(".menu-title");
      return title && title.textContent.trim() === "Fleet";
    });
    if (!fleet) return [{ title: "Units", ids: Object.keys(units) }];
    const groups = [];
    fleet.querySelectorAll(".menu-sub").forEach((sub) => {
      const links = sub.nextElementSibling;
      const ids = links ? [...links.querySelectorAll("[data-vehicle]")].map((button) => button.dataset.vehicle) : [];
      if (ids.length) groups.push({ title: sub.textContent.trim(), ids });
    });
    return groups;
  }

  function placesByKind() {
    return kindOrder
      .map((kind) => ({
        kind,
        title: kindNames[kind],
        places: places.filter((place) => place.kind === kind).sort((a, b) => a.name.localeCompare(b.name)),
      }))
      .filter((group) => group.places.length);
  }

  function crewsAt(place) {
    const name = place.name.toLowerCase();
    return Object.values(units)
      .filter((unit) => (unit.place || "").toLowerCase() === name)
      .map((unit) => unit.name);
  }

  function pageShell(title) {
    const wrap = document.createElement("div");
    wrap.className = "sheet-inner";
    const kicker = document.createElement("p");
    kicker.className = "sheet-kicker";
    kicker.textContent = "Project SLOC";
    const heading = document.createElement("h2");
    heading.className = "sheet-title";
    heading.id = "sheet-title";
    heading.tabIndex = -1;
    heading.textContent = title;
    wrap.append(kicker, heading);
    return wrap;
  }

  function paragraph(text, className) {
    const node = document.createElement("p");
    node.className = className;
    node.textContent = text;
    return node;
  }

  function groupHeading(text) {
    const node = document.createElement("h3");
    node.className = "sheet-group";
    node.textContent = text;
    return node;
  }

  function fieldWrap(label, control) {
    const field = document.createElement("label");
    field.className = "field";
    const span = document.createElement("span");
    span.textContent = label;
    field.append(span, control);
    return field;
  }

  function addPlaceholder(select, text, selected) {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = text;
    option.disabled = true;
    option.selected = selected;
    select.appendChild(option);
  }

  function textButton(label, onClick) {
    const node = document.createElement("button");
    node.type = "button";
    node.className = "text-btn";
    node.textContent = label;
    node.addEventListener("click", onClick);
    return node;
  }

  function actionGroup(buttons) {
    const wrap = document.createElement("div");
    wrap.className = "row-actions";
    buttons.forEach((button) => wrap.appendChild(button));
    return wrap;
  }

  function statusNode(status) {
    const node = document.createElement("span");
    node.className = "run-status run-" + String(status || "").toLowerCase().replace(/\s+/g, "-");
    node.textContent = status || "—";
    return node;
  }

  function sheetTable(headers, rows) {
    const wrap = document.createElement("div");
    wrap.className = "table-wrap";
    const table = document.createElement("table");
    table.className = "sheet-table";
    const thead = document.createElement("thead");
    const headRow = document.createElement("tr");
    headers.forEach((header) => {
      const cell = document.createElement("th");
      cell.scope = "col";
      cell.textContent = header;
      headRow.appendChild(cell);
    });
    thead.appendChild(headRow);
    const tbody = document.createElement("tbody");
    rows.forEach((row) => {
      const tr = document.createElement("tr");
      row.forEach((value) => {
        const cell = document.createElement("td");
        if (value instanceof Node) cell.appendChild(value);
        else cell.textContent = value == null || value === "" ? "—" : String(value);
        tr.appendChild(cell);
      });
      tbody.appendChild(tr);
    });
    table.append(thead, tbody);
    wrap.appendChild(table);
    return wrap;
  }

  function valueOf(id) {
    const node = document.getElementById(id);
    return node ? node.value : "";
  }

  function formatWhen(iso) {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  }

  function applyMarkers() {
    placeMarkers.forEach(({ place, marker }) => {
      const show = placeVisible(place.kind) || closestPlaces.has(place.id);
      if (show) {
        if (!map.hasLayer(marker)) marker.addTo(map);
      } else if (map.hasLayer(marker)) {
        map.removeLayer(marker);
      }
      const icon = marker.getElement();
      if (icon) icon.classList.toggle("is-closest", closestPlaces.has(place.id));
    });
    Object.entries(unitMarkers).forEach(([id, marker]) => {
      marker.setIcon(unitIcon(units[id], id === selectedVehicleId, closestUnits.get(id) || ""));
      if (unitVisible(units[id]) || closestUnits.has(id)) {
        if (!map.hasLayer(marker)) marker.addTo(map);
      } else if (map.hasLayer(marker)) {
        map.removeLayer(marker);
      }
    });
  }

  function placeVisible(kind) {
    if (activeView === "stations") return kind === "fire";
    if (activeView === "hospitals") return kind === "hospital";
    if (activeView === "police") return kind === "police";
    if (["runs", "alerts", "en-route", "on-scene", "available", "units"].includes(activeView)) return false;
    return true;
  }

  function unitVisible(unit) {
    if (!settings.showUnits) return false;
    if (activeView === "stations" || activeView === "hospitals" || activeView === "police") return false;
    if (activeView === "runs" || activeView === "alerts") {
      return unit.status === "En route" || unit.status === "On scene";
    }
    if (activeView === "en-route") return unit.status === "En route";
    if (activeView === "on-scene") return unit.status === "On scene";
    if (activeView === "available") return unit.status === "Available" || unit.status === "At station";
    return true;
  }

  function unitIcon(unit, selected, found) {
    const moving = unit.status === "En route" || unit.status === "On scene" || unit.status === "Staging";
    const closest = found ? ` is-closest" data-find="${found}` : "";
    return L.divIcon({
      className: "unit-pin",
      html: `<span class="unit-chip${moving ? " is-moving" : ""}${selected ? " is-selected" : ""}${closest}">${unit.name}</span>`,
      iconSize: [96, 22],
      iconAnchor: [48, 11],
    });
  }

  function zipFromQuery(value) {
    const match = String(value).trim().match(/^(\d{5})(?:-\d{4})?$/);
    return match ? match[1] : "";
  }

  function clearZipHighlight() {
    if (zipLayer) {
      map.removeLayer(zipLayer);
      zipLayer = null;
    }
    zipShown = "";
  }

  function highlightZip(code, force) {
    if (!code) {
      zipToken += 1;
      if (zipShown || zipNote) {
        clearZipHighlight();
        zipNote = "";
        render();
      }
      return;
    }
    if (!force && code === zipShown && zipLayer) return;
    const token = ++zipToken;
    zipNote = `Looking up ZIP ${code}…`;
    render();
    fetch(`/api/zip?code=${code}`)
      .then((response) => response.json().then((payload) => ({ ok: response.ok, payload })))
      .then(({ ok, payload }) => {
        if (token !== zipToken) return;
        if (!ok || !payload.found || !payload.geojson) {
          clearZipHighlight();
          zipNote = payload.error || `No map area for ZIP ${code}.`;
          render();
          return;
        }
        if (zipLayer) map.removeLayer(zipLayer);
        zipLayer = L.geoJSON(payload.geojson, {
          interactive: false,
          style: {
            color: "#14632c",
            weight: 3,
            fillColor: "#1b7f38",
            fillOpacity: 0.32,
          },
          onEachFeature(feature, layer) {
            layer.bindTooltip(code, {
              permanent: true,
              direction: "center",
              className: "zip-label",
              opacity: 1,
            });
          },
        }).addTo(map);
        zipLayer.bringToBack();
        zipShown = code;
        zipNote = `ZIP ${code} is highlighted.`;
        if (activePage) setView("live");
        const bounds = zipLayer.getBounds();
        if (bounds.isValid()) {
          const panelOpen = display.classList.contains("is-unit-open");
          const right = panelOpen ? Math.round(display.clientWidth * 0.46) + 28 : 36;
          map.flyToBounds(bounds, {
            paddingTopLeft: [36, 48],
            paddingBottomRight: [right, 88],
            maxZoom: 14,
            duration: 0.7,
          });
        }
        render();
      })
      .catch(() => {
        if (token !== zipToken) return;
        clearZipHighlight();
        zipNote = `Could not look up ZIP ${code}.`;
        render();
      });
  }

  function applySearch() {
    const query = searchInput.value.trim().toLowerCase();
    const zip = zipFromQuery(searchInput.value);
    highlightZip(zip);
    const menuQuery = zip ? "" : query;
    document.querySelectorAll("#menu-list a, #menu-list .vehicle").forEach((item) => {
      item.hidden = Boolean(menuQuery) && !item.textContent.toLowerCase().includes(menuQuery);
    });
    document.querySelectorAll(".menu-group").forEach((group) => {
      group.querySelectorAll(".menu-sub").forEach((sub) => {
        const links = sub.nextElementSibling;
        const any = Boolean(links) && [...links.querySelectorAll("a, button")].some((item) => !item.hidden);
        sub.hidden = !any;
        if (links && links.classList.contains("menu-links")) links.hidden = !any;
      });
      group.hidden = ![...group.querySelectorAll("a, button")].some((item) => !item.hidden);
    });
    menuEmpty.hidden = [...document.querySelectorAll(".menu-group")].some((group) => !group.hidden);
  }

  function openUnitPanel(id) {
    panelUnitId = id;
    display.classList.add("is-unit-open");
    unitPanel.setAttribute("aria-hidden", "false");
    unitPanel.inert = false;
    window.setTimeout(() => {
      if (panelUnitId === id) syncCam(true);
    }, 260);
  }

  function closeUnitPanel() {
    panelUnitId = "";
    factSignature = "";
    display.classList.remove("is-unit-open");
    unitPanel.setAttribute("aria-hidden", "true");
    unitPanel.inert = true;
  }

  function ensureCam() {
    if (camMap) return;
    camMap = L.map("unit-cam", {
      zoomControl: false,
      attributionControl: false,
      dragging: false,
      scrollWheelZoom: false,
      doubleClickZoom: false,
      boxZoom: false,
      keyboard: false,
      touchZoom: false,
    });
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
    }).addTo(camMap);
  }

  function syncCam(force) {
    if (!panelUnitId || !units[panelUnitId]) return;
    if (!camMap && !force) return;
    const unit = units[panelUnitId];
    ensureCam();
    const next = [unit.lat, unit.lng];
    if (force) {
      camMap.invalidateSize();
      camMap.setView(next, 18);
      return;
    }
    const here = camMap.getCenter();
    if (!here || haversine(here.lat, here.lng, unit.lat, unit.lng) < 2) return;
    camMap.panTo(next, { animate: true, duration: 0.4 });
  }

  function renderUnitPanel() {
    if (!panelUnitId || !units[panelUnitId]) return;
    const id = panelUnitId;
    const unit = units[id];
    const info = UNIT_INFO[id] || {
      station: "Unassigned",
      agency: "Unknown",
      crew: "—",
      type: "Unit",
      radio: "—",
    };
    unitPanelName.textContent = unit.name;
    unitPanelType.textContent = info.type;
    unitPanelStatus.textContent = unit.status;
    unitPanelStatus.className = `unit-panel-status is-${statusSlug(unit.status)}`;

    const elapsed = lightsElapsed(id, unit);
    const facts = [
      ["Destination", destinationText(unit)],
      ["Coordinates", formatCoords(unit.lat, unit.lng)],
      ["Belongs to", `${info.station} · ${info.agency}`],
      ["Red lights", elapsed == null ? "Off" : `On for ${formatDuration(elapsed)}`, elapsed == null ? "" : "is-lights-on"],
      ["From you", fromYouText(unit)],
    ];
    if (unit.dest && unit.status === "En route") {
      const meters = haversine(unit.lat, unit.lng, unit.dest.lat, unit.dest.lng);
      facts.push(["ETA", `${formatEta(meters)} · ${formatDistance(meters)} left`]);
    }
    facts.push(["Crew", info.crew], ["Radio", info.radio], ["Movement", movementText(unit, motion[id])]);

    const signature = `${id}:${facts.map((fact) => fact[0]).join("|")}`;
    if (signature !== factSignature) {
      factSignature = signature;
      Object.keys(factValues).forEach((key) => delete factValues[key]);
      unitFacts.replaceChildren(
        ...facts.map(([label, value, className]) => {
          const row = document.createElement("div");
          const dd = el("dd", value);
          if (className) dd.className = className;
          factValues[label] = dd;
          row.append(el("dt", label), dd);
          return row;
        })
      );
    } else {
      facts.forEach(([label, value, className]) => {
        const dd = factValues[label];
        if (!dd) return;
        dd.textContent = value;
        dd.className = className || "";
      });
    }

    const move = motion[id];
    unitCamCaption.textContent = `Dash camera · ${camFacing(unit, move)}`;
    unitCamOsd.textContent = `${unit.name} · ${camStamp()}`;
    syncCam(false);
  }

  function lightsElapsed(id, unit) {
    const on = unit.status === "En route" || unit.status === "On scene" || unit.status === "Staging";
    if (!on) {
      delete lightsSeen[id];
      return null;
    }
    if (typeof unit.lightsOnAt === "number") return Date.now() - unit.lightsOnAt * 1000;
    if (!lightsSeen[id]) lightsSeen[id] = Date.now() - (LIGHTS_SEED_MS[id] || 0);
    return Date.now() - lightsSeen[id];
  }

  function destinationText(unit) {
    if (unit.dest && unit.dest.label) return unit.dest.label;
    if (unit.status === "En route" || unit.status === "On scene" || unit.status === "Staging") {
      return unit.place || "Assigned";
    }
    return "No destination";
  }

  function fromYouText(unit) {
    if (locationState.status !== "live") return "Location is off";
    const meters = haversine(locationState.lat, locationState.lng, unit.lat, unit.lng);
    const direction = compassName(bearing(locationState.lat, locationState.lng, unit.lat, unit.lng));
    return `${formatDistance(meters)} ${direction}`;
  }

  function camFacing(unit, move) {
    if (move && move.moving && move.heading != null) return `Facing ${compassName(move.heading)}`;
    if (unit.status === "En route") return "Responding";
    if (unit.status === "On scene" || unit.status === "Staging") return "On scene";
    return "Parked";
  }

  function movementText(unit, move) {
    if (move && move.moving && move.heading != null) return `Driving ${compassName(move.heading)}`;
    if (unit.status === "En route") return "Responding";
    if (unit.status === "On scene") return "On scene";
    if (unit.status === "Staging") return "Staged";
    return "Stopped";
  }

  function sampleMotion(id, unit) {
    const now = performance.now();
    const prev = motion[id];
    if (!prev) {
      motion[id] = { lat: unit.lat, lng: unit.lng, t: now, heading: null, moving: false };
      return;
    }
    const dt = (now - prev.t) / 1000;
    if (dt < 0.35) return;
    const moved = haversine(prev.lat, prev.lng, unit.lat, unit.lng);
    if (moved > 1.5) {
      prev.heading = bearing(prev.lat, prev.lng, unit.lat, unit.lng);
      prev.moving = true;
    } else if (dt > 1.2) {
      prev.moving = false;
    }
    prev.lat = unit.lat;
    prev.lng = unit.lng;
    prev.t = now;
  }

  function statusSlug(status) {
    if (status === "En route") return "enroute";
    if (status === "On scene") return "onscene";
    if (status === "Staging") return "staging";
    if (status === "At station") return "station";
    return "available";
  }

  function camStamp() {
    return new Date().toLocaleTimeString(undefined, {
      hour: "numeric",
      minute: "2-digit",
      second: "2-digit",
    });
  }

  function formatDuration(ms) {
    const total = Math.max(0, Math.floor(ms / 1000));
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const seconds = total % 60;
    if (hours > 0) return `${hours}h ${minutes}m`;
    if (minutes > 0) return `${minutes}m ${String(seconds).padStart(2, "0")}s`;
    return `${seconds}s`;
  }

  function formatDistance(meters) {
    const miles = meters / 1609.344;
    if (miles < 0.1) return `${Math.round(meters * 3.28084)} ft`;
    if (miles < 10) return `${miles.toFixed(1)} mi`;
    return `${Math.round(miles)} mi`;
  }

  function formatEta(meters) {
    const minutes = (meters / 1609.344 / 32) * 60;
    if (minutes < 1) return "Under 1 min";
    return `${Math.round(minutes)} min`;
  }

  function haversine(lat1, lng1, lat2, lng2) {
    const earth = 6371000;
    const p1 = (lat1 * Math.PI) / 180;
    const p2 = (lat2 * Math.PI) / 180;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLng = ((lng2 - lng1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(p1) * Math.cos(p2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * earth * Math.asin(Math.min(1, Math.sqrt(a)));
  }

  function bearing(lat1, lng1, lat2, lng2) {
    const p1 = (lat1 * Math.PI) / 180;
    const p2 = (lat2 * Math.PI) / 180;
    const dLng = ((lng2 - lng1) * Math.PI) / 180;
    const y = Math.sin(dLng) * Math.cos(p2);
    const x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dLng);
    return (Math.atan2(y, x) * 180) / Math.PI;
  }

  function compassName(deg) {
    const names = ["north", "northeast", "east", "southeast", "south", "southwest", "west", "northwest"];
    const normalized = (deg % 360 + 360) % 360;
    return names[Math.round(normalized / 45) % 8];
  }

  function render() {
    Object.keys(units).forEach((id) => sampleMotion(id, units[id]));
    const where =
      locationState.status === "live"
        ? `${formatCoords(locationState.lat, locationState.lng)} · ±${Math.round(locationState.accuracy)} m`
        : locationState.detail;
    const nodes = [el("strong", locationState.message), el("span", where), el("span", viewNames[activeView] || "Live map")];
    if (selectedVehicleId && units[selectedVehicleId]) {
      const unit = units[selectedVehicleId];
      nodes.push(el("span", `${unit.name} · ${unit.status}`), el("span", unit.place));
    }
    if (playHint) nodes.push(el("span", playHint));
    if (zipNote) nodes.push(el("span", zipNote));
    if (locationState.note) nodes.push(el("span", locationState.note));
    mapCard.replaceChildren(...nodes);
    locateButton.disabled = locationState.status === "pending";
    locateButton.textContent =
      locationState.status === "live" ? "Pinned on you" : locationState.status === "pending" ? "Locating…" : "Use my location";
    renderUnitPanel();
  }

  function onPosition(position) {
    const next = {
      lat: position.coords.latitude,
      lng: position.coords.longitude,
      accuracy: position.coords.accuracy,
    };
    locationState = { ...locationState, status: "live", message: "Your location", ...next };
    youMarker.setLatLng([next.lat, next.lng]);
    if (!map.hasLayer(youMarker)) youMarker.addTo(map);
    if (recenterOnFix || (!hasCentered && !zipShown)) {
      map.flyTo([next.lat, next.lng], 14, { duration: 0.7 });
      hasCentered = true;
      recenterOnFix = false;
    }
    render();
  }

  function onGeoError(error) {
    if (locationState.status === "live" && error && error.code === 3) return;
    const denied = error && error.code === 1;
    locationState = {
      ...locationState,
      status: "fallback",
      message: denied ? "Location denied." : error && error.code === 3 ? "Location timed out." : "Location unavailable.",
      detail: denied
        ? "Allow location for this site, then press Use my location. The practice units stay on the map."
        : "Press Use my location to drop your dot. Scroll the wheel to zoom.",
    };
    render();
  }

  function askForLocation() {
    if (!navigator.geolocation) {
      onGeoError({ code: 2 });
      return;
    }
    locationState = {
      ...locationState,
      status: "pending",
      message: "Asking for your location…",
      detail: "Allow location and the blue dot will sit on you. Scroll to zoom.",
      note: "",
    };
    render();
    if (watchId !== null) navigator.geolocation.clearWatch(watchId);
    watchId = navigator.geolocation.watchPosition(onPosition, onGeoError, {
      enableHighAccuracy: true,
      maximumAge: 0,
      timeout: 15000,
    });
  }

  function formatCoords(lat, lng) {
    return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  }

  function el(tag, text) {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  }

  unitPanel.inert = true;
  unitPanelClose.addEventListener("click", closeUnitPanel);
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (pointerMenu.classList.contains("is-open")) {
      closePointerMenu();
      return;
    }
    if (measuring || lastMeasureText) {
      exitMeasureMode(true);
      playHint = "Measure is off.";
      render();
      return;
    }
    if (closestUnits.size || closestPlaces.size) {
      clearPointerSearch();
      playHint = "Right-click the map to find the closest unit or station.";
      render();
      return;
    }
    if (panelUnitId) closeUnitPanel();
  });
  window.addEventListener("resize", () => {
    if (camMap && panelUnitId) camMap.invalidateSize();
  });

  applyMarkers();
  render();
  markNav();
  if (settings.locateOnOpen) askForLocation();
  setTimeout(() => map.invalidateSize(), 0);
  pullState().catch(() => {
    boardError = "The server is not answering. Start it with python server.py";
    playHint = boardError;
    render();
    if (activePage) {
      pageSig = "";
      renderPage(false);
    }
  });
  window.setInterval(() => {
    pullState().catch(() => {});
  }, 500);
})();
