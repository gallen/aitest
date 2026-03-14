const categoryStyles = {
  Maritime: { color: "#0ea5e9" },
  Revolution: { color: "#ef4444" },
  Industry: { color: "#f97316" },
  Arts: { color: "#8b5cf6" },
  Seaside: { color: "#10b981" },
  Sports: { color: "#f59e0b" },
};

const pois = [
  {
    id: "sandy-hook-lighthouse",
    name: "Sandy Hook Lighthouse",
    town: "Highlands / Sandy Hook",
    coordinates: [40.4661, -74.0007],
    category: "Maritime",
    description:
      "A lighthouse at the northern end of the county that anchors the approach to New York Harbor and the Sandy Hook peninsula.",
    history:
      "Completed in 1764, Sandy Hook Lighthouse is widely recognized as the oldest operating lighthouse in the United States. The tower remained strategically important through the Revolutionary War and later military activity around Fort Hancock.",
  },
  {
    id: "twin-lights",
    name: "Twin Lights Historic Site",
    town: "Highlands",
    coordinates: [40.4039, -73.9893],
    category: "Maritime",
    description:
      "A hilltop beacon and museum with sweeping views over the Navesink Highlands, Sandy Hook Bay, and the Atlantic coast.",
    history:
      "The current Twin Lights station opened in 1862 and became known for advances in maritime navigation. The site is also associated with Guglielmo Marconi's 1899 wireless telegraph demonstrations tied to America's Cup reporting.",
  },
  {
    id: "monmouth-battlefield",
    name: "Monmouth Battlefield State Park",
    town: "Manalapan / Freehold area",
    coordinates: [40.2791, -74.3142],
    category: "Revolution",
    description:
      "A preserved landscape of fields, orchards, and trails marking one of the most important Revolutionary War sites in New Jersey.",
    history:
      "The Battle of Monmouth took place here on June 28, 1778, during one of the largest engagements of the American Revolution. The site is also linked to the enduring local legend of Molly Pitcher and preserves the terrain that shaped the battle.",
  },
  {
    id: "allaire-village",
    name: "Allaire Village",
    town: "Wall Township",
    coordinates: [40.1612, -74.1253],
    category: "Industry",
    description:
      "A restored 19th-century iron-making village inside Allaire State Park, with workshops, homes, and interpretive programming.",
    history:
      "Industrialist James P. Allaire developed the Howell Works here in the 1820s to support regional iron production. After the industrial village declined, preservationists and the state transformed the area into a living-history destination.",
  },
  {
    id: "count-basie-center",
    name: "Count Basie Center for the Arts",
    town: "Red Bank",
    coordinates: [40.3494, -74.0646],
    category: "Arts",
    description:
      "A major performing arts venue in downtown Red Bank that hosts concerts, theater, film, and community programming.",
    history:
      "The building opened in 1926 as the Carlton Theatre and later became the Count Basie Theatre in honor of Red Bank-born jazz legend William 'Count' Basie. It remains one of the county's best-known cultural landmarks.",
  },
  {
    id: "asbury-park-boardwalk",
    name: "Asbury Park Boardwalk & Convention Hall",
    town: "Asbury Park",
    coordinates: [40.2209, -73.9989],
    category: "Seaside",
    description:
      "A classic Jersey Shore destination centered on the boardwalk, beachfront, and the landmark Convention Hall complex.",
    history:
      "Convention Hall opened in 1930 during Asbury Park's resort era. The surrounding boardwalk later became closely tied to the city's music scene and has remained central to the area's identity and revival.",
  },
  {
    id: "monmouth-park",
    name: "Monmouth Park Racetrack",
    town: "Oceanport",
    coordinates: [40.3145, -74.0154],
    category: "Sports",
    description:
      "A historic thoroughbred racetrack and event venue near the county's northern shore communities.",
    history:
      "Monmouth Park opened in 1870 and soon became one of the country's notable racing venues. Although it faced interruptions from changing gambling laws and other historical shifts, it remains a prominent Monmouth County landmark.",
  },
];

const countyBounds = L.latLngBounds(
  [40.098, -74.365],
  [40.49, -73.97]
);

const map = L.map("map", {
  zoomControl: false,
  scrollWheelZoom: true,
});

L.control.zoom({ position: "topright" }).addTo(map);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution:
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
}).addTo(map);

map.fitBounds(countyBounds, {
  padding: [24, 24],
});

const detailPanel = document.querySelector("#detailPanel");
const poiList = document.querySelector("#poiList");
const poiCount = document.querySelector("#poiCount");
const legend = document.querySelector("#legend");
const resetViewButton = document.querySelector("#resetViewButton");

const markerLookup = new Map();
let selectedPoiId = null;

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function getCategoryMarkup(category) {
  const { color } = categoryStyles[category];

  return `
    <span class="category-pill">
      <span class="poi-dot" style="background:${color}"></span>
      ${escapeHtml(category)}
    </span>
  `;
}

function renderLegend() {
  legend.innerHTML = Object.entries(categoryStyles)
    .map(
      ([name, style]) => `
        <span class="legend-item">
          <span class="legend-dot" style="background:${style.color}"></span>
          ${escapeHtml(name)}
        </span>
      `
    )
    .join("");
}

function renderPoiList() {
  poiCount.textContent = `${pois.length} places`;
  poiList.innerHTML = "";

  pois.forEach((poi) => {
    const item = document.createElement("li");
    item.className = "poi-list-item";

    const button = document.createElement("button");
    button.type = "button";
    button.className = "poi-button";
    button.dataset.poiId = poi.id;
    button.innerHTML = `
      <div class="poi-button-top">
        ${getCategoryMarkup(poi.category)}
      </div>
      <h3>${escapeHtml(poi.name)}</h3>
      <p class="poi-location">${escapeHtml(poi.town)}</p>
    `;

    button.addEventListener("click", () => {
      selectPoi(poi.id, { flyTo: true, openPopup: true });
    });

    item.append(button);
    poiList.append(item);
  });
}

function getMarkerStyle(poi, isActive) {
  const { color } = categoryStyles[poi.category];

  return {
    radius: isActive ? 11 : 8,
    fillColor: color,
    color: isActive ? "#0f172a" : "#ffffff",
    weight: isActive ? 3 : 2,
    opacity: 1,
    fillOpacity: 0.95,
  };
}

function updateSelectionUi() {
  document.querySelectorAll(".poi-button").forEach((button) => {
    const isActive = button.dataset.poiId === selectedPoiId;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  pois.forEach((poi) => {
    const marker = markerLookup.get(poi.id);
    const isActive = poi.id === selectedPoiId;

    marker.setStyle(getMarkerStyle(poi, isActive));

    if (isActive) {
      marker.bringToFront();
    }
  });
}

function updateDetailPanel(poi) {
  detailPanel.innerHTML = `
    <p class="detail-kicker">Point of interest</p>
    <h2 id="detail-title">${escapeHtml(poi.name)}</h2>
    <p class="detail-lead">${escapeHtml(poi.town)}</p>
    <div class="detail-meta">
      ${getCategoryMarkup(poi.category)}
    </div>
    <div class="detail-block">
      <h3>Description</h3>
      <p>${escapeHtml(poi.description)}</p>
    </div>
    <div class="detail-block">
      <h3>History</h3>
      <p>${escapeHtml(poi.history)}</p>
    </div>
  `;
}

function createPopupContent(poi) {
  return `
    <div class="map-popup">
      <h3>${escapeHtml(poi.name)}</h3>
      <p class="popup-town">${escapeHtml(poi.town)}</p>
      <p>${escapeHtml(poi.description)}</p>
      <p><strong>History:</strong> ${escapeHtml(poi.history)}</p>
    </div>
  `;
}

function selectPoi(poiId, options = {}) {
  const { flyTo = false, openPopup = false } = options;
  const poi = pois.find((entry) => entry.id === poiId);

  if (!poi) {
    return;
  }

  selectedPoiId = poi.id;
  updateDetailPanel(poi);
  updateSelectionUi();

  const marker = markerLookup.get(poi.id);

  if (flyTo) {
    map.flyTo(poi.coordinates, 12, { duration: 0.75 });
  }

  if (openPopup) {
    marker.openPopup();
  }
}

function renderMarkers() {
  pois.forEach((poi) => {
    const marker = L.circleMarker(poi.coordinates, getMarkerStyle(poi, false))
      .bindPopup(createPopupContent(poi), { maxWidth: 300 })
      .on("click", () => {
        selectPoi(poi.id, { flyTo: false, openPopup: false });
      })
      .addTo(map);

    markerLookup.set(poi.id, marker);
  });
}

renderLegend();
renderPoiList();
renderMarkers();
updateSelectionUi();

resetViewButton.addEventListener("click", () => {
  map.closePopup();
  map.fitBounds(countyBounds, {
    padding: [24, 24],
  });
});
