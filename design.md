# Monmouth County POI Map Design

## Goal
Build a lightweight website that opens directly to an interactive map focused on Monmouth County, New Jersey, and highlights several points of interest. Selecting a point of interest should reveal a short description and a brief history.

## Constraints
- Keep the implementation lightweight and easy to host.
- Use free and open resources.
- Avoid paid APIs and unnecessary build tooling.

## Technical Approach
- Use a static site with plain HTML, CSS, and JavaScript.
- Use Leaflet from a CDN for map rendering.
- Use OpenStreetMap tiles for the basemap.
- Store the point-of-interest dataset locally in JavaScript so the site can work without a backend.

## Information Architecture
- `index.html`
	- Header introducing the map.
	- Main two-column layout with the map on the left and supporting content on the right.
	- A detail panel that updates when a marker or list item is selected.
- `styles.css`
	- Responsive layout, card styling, and map sizing.
- `script.js`
	- Map setup and county-focused bounds.
	- Local POI dataset.
	- Marker rendering and click handling.
	- Detail-panel updates and reset-view behavior.

## Data Model
Each POI entry will include:
- `name`
- `town`
- `coordinates`
- `category`
- `description`
- `history`

## User Flow
1. Open the site.
2. The map loads centered on Monmouth County.
3. POI markers are visible immediately.
4. Clicking a marker or a sidebar item updates the detail panel with description and historical context.
5. A reset action returns the map to the full county view.

## Content Strategy
- Use a curated set of well-known Monmouth County landmarks.
- Keep descriptions concise and readable.
- Include historical context directly in the UI instead of requiring another page.

## Non-Goals
- No backend or database.
- No account system.
- No complex GIS tooling or heavyweight framework.
