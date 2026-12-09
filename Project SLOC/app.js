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
    help: "Help",
    settings: "Settings",
  };

  const menuLinks = [...document.querySelectorAll("[data-view]")];
  const vehicleButtons = [...document.querySelectorAll("#menu-list [data-vehicle]")];
  const menuEmpty = document.getElementById("menu-empty");
  const searchForm = document.getElementById("search-form");
  const searchInput = document.getElementById("search");
  const browseButton = document.getElementById("browse");
  const sidemenu = document.getElementById("sidemenu");
  const mapCard = document.getElementById("map-card");
  const locateButton = document.getElementById("locate");

  const map = L.map("map", {
    scrollWheelZoom: true,
    wheelPxPerZoomLevel: 80,
  }).setView([HOME.lat, HOME.lng], 13);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap",
  }).addTo(map);

  map.scrollWheelZoom.enable();

  let activeView = "live";
  let selectedVehicleId = "";
  let playHint = "Loading the board from the server…";
  let boardReady = false;
  const destMarkers = {};
  const placeMarkers = [];
  const unitMarkers = {};
  let watchId = null;
  let hasCentered = false;
  let recenterOnFix = false;
  let locationState = {
    status: "pending",
    lat: HOME.lat,
    lng: HOME.lng,
    accuracy: null,
    message: "Asking for your location…",
    detail: "Allow location and the blue dot will sit on you. Scroll to zoom.",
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
        if (selectedVehicleId) {
          sendUnit(selectedVehicleId, place.lat, place.lng, place.name);
          return;
        }
        const view = place.kind === "fire" ? "stations" : place.kind === "hospital" ? "hospitals" : "police";
        setView(view);
        map.panTo([place.lat, place.lng]);
      });
      placeMarkers.push({ place, marker });
    });

    Object.entries(units).forEach(([id, unit]) => {
      const marker = L.marker([unit.lat, unit.lng], {
        icon: unitIcon(unit, false),
        title: unit.name,
      });
      marker.bindPopup(`<strong>${unit.name}</strong><br>${unit.status}<br>${unit.place}`);
      marker.on("click", (event) => {
        if (event.originalEvent) L.DomEvent.stop(event.originalEvent);
        selectVehicle(id);
      });
      unitMarkers[id] = marker;
    });
    boardReady = true;
  }

  menuLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      if (link.dataset.view) setView(link.dataset.view);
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
    if (!selectedVehicleId) {
      playHint = "Pick a unit under Fleet, then click the map to send it.";
      render();
      return;
    }
    sendUnit(selectedVehicleId, event.latlng.lat, event.latlng.lng, "Dropped pin");
  });

  function selectVehicle(id) {
    if (!units[id]) return;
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
    unitMarkers[id].openPopup();
    applyMarkers();
    render();
  }

  function sendUnit(id, lat, lng, label) {
    const unit = units[id];
    if (!unit) return;
    unit.status = "En route";
    unit.place = label;
    unit.dest = { lat, lng, label };
    playHint = `${unit.name} is driving to ${label}.`;
    if (activeView !== "live") setView("live");
    placeDestMarker(id);
    unitMarkers[id].setPopupContent(`<strong>${unit.name}</strong><br>En route<br>${label}`);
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
      marker.setPopupContent(`<strong>${unit.name}</strong><br>${unit.status}<br>${unit.place}`);
      placeDestMarker(id);
      if (id === selectedVehicleId && unit.status === "On scene" && playHint.includes("driving")) {
        playHint = `${unit.name} is on scene at ${unit.place}.`;
      }
    });
    applyMarkers();
    render();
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
        if (!boardReady) {
          buildBoard();
          playHint = "Pick a unit under Fleet, then click the map to send it.";
          applyMarkers();
          render();
          return;
        }
        syncBoard();
      });
  }

  function setView(view) {
    activeView = viewNames[view] ? view : "live";
    menuLinks.forEach((link) => {
      const on = link.dataset.view === activeView && Boolean(link.closest("#menu-list"));
      link.classList.toggle("is-active", on);
      if (on) link.setAttribute("aria-current", "page");
      else if (link.closest("#menu-list")) link.removeAttribute("aria-current");
    });
    if (locationState.note) locationState = { ...locationState, note: "" };
    applyMarkers();
    render();
  }

  function applyMarkers() {
    placeMarkers.forEach(({ place, marker }) => {
      if (placeVisible(place.kind)) {
        if (!map.hasLayer(marker)) marker.addTo(map);
      } else if (map.hasLayer(marker)) {
        map.removeLayer(marker);
      }
    });
    Object.entries(unitMarkers).forEach(([id, marker]) => {
      marker.setIcon(unitIcon(units[id], id === selectedVehicleId));
      if (unitVisible(units[id])) {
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
    if (activeView === "stations" || activeView === "hospitals" || activeView === "police") return false;
    if (activeView === "runs" || activeView === "alerts") {
      return unit.status === "En route" || unit.status === "On scene";
    }
    if (activeView === "en-route") return unit.status === "En route";
    if (activeView === "on-scene") return unit.status === "On scene";
    if (activeView === "available") return unit.status === "Available" || unit.status === "At station";
    return true;
  }

  function unitIcon(unit, selected) {
    const moving = unit.status === "En route" || unit.status === "On scene" || unit.status === "Staging";
    return L.divIcon({
      className: "unit-pin",
      html: `<span class="unit-chip${moving ? " is-moving" : ""}${selected ? " is-selected" : ""}">${unit.name}</span>`,
      iconSize: [96, 22],
      iconAnchor: [48, 11],
    });
  }

  function applySearch() {
    const query = searchInput.value.trim().toLowerCase();
    document.querySelectorAll("#menu-list a, #menu-list .vehicle").forEach((item) => {
      item.hidden = Boolean(query) && !item.textContent.toLowerCase().includes(query);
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

  function render() {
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
    if (locationState.note) nodes.push(el("span", locationState.note));
    mapCard.replaceChildren(...nodes);
    locateButton.disabled = locationState.status === "pending";
    locateButton.textContent =
      locationState.status === "live" ? "Pinned on you" : locationState.status === "pending" ? "Locating…" : "Use my location";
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
    if (!hasCentered || recenterOnFix) {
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

  applyMarkers();
  render();
  askForLocation();
  setTimeout(() => map.invalidateSize(), 0);
  pullState().catch(() => {
    playHint = "The server is not answering. Start it with python server.py";
    render();
  });
  window.setInterval(() => {
    pullState().catch(() => {});
  }, 500);
})();
