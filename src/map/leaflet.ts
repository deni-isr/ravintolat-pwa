// /src/map/leaflet.ts
import L, { Map as LeafletMap, Marker as LeafletMarker, LatLngBounds } from 'leaflet';
import 'leaflet/dist/leaflet.css';

import type { Restaurant, LatLon } from '../types';
import { haversineMeters } from '../utils';

let map: LeafletMap | null = null;
let userMarker: LeafletMarker | null = null;
let restaurantMarkers = new Map<string, LeafletMarker>();

// Иконки
const restaurantIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

const userIcon = L.divIcon({
  className: 'user-pin',
  html: '<div style="width:18px;height:18px;border-radius:999px;background:#4a53fa;border:2px solid #fff;box-shadow:0 0 0 2px #4a53fa"></div>',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

export function initMap(containerId = 'map', center: [number, number] = [60.1699, 24.9384], zoom = 12) {
  const el = document.getElementById(containerId);
  if (!el) throw new Error(`#${containerId} not found`);

  map = L.map(el, { zoomControl: true }).setView(center, zoom);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19,
  }).addTo(map);
  
  setTimeout(() => map?.invalidateSize(), 50);
}

export function setUserLocation(pos: LatLon) {
  if (!map) return;
  if (userMarker) {
    userMarker.setLatLng([pos.lat, pos.lon]);
  } else {
    userMarker = L.marker([pos.lat, pos.lon], { icon: userIcon, title: 'Sinä olet tässä' }).addTo(map);
  }
}

export function setRestaurants(restaurants: Restaurant[]) {
  if (!map) return;

  for (const m of restaurantMarkers.values()) m.remove();
  restaurantMarkers.clear();

  for (const r of restaurants) {
    const coords = r.location?.coordinates; // [lon, lat]
    if (!coords) continue;
    const [lon, lat] = coords;
    const marker = L.marker([lat, lon], { icon: restaurantIcon, title: r.name })
      .addTo(map!)
      .bindPopup(`<strong>${r.name}</strong><br>${r.address ?? ''}, ${r.city ?? ''}`);
    restaurantMarkers.set(r._id, marker);
  }
}

export function fitToAll(pad = 0.08) {
  if (!map || restaurantMarkers.size === 0) return;
  const bounds = new LatLngBounds([]);
  restaurantMarkers.forEach((m) => bounds.extend(m.getLatLng()));
  if (userMarker) bounds.extend(userMarker.getLatLng());
  map.fitBounds(bounds.pad(pad), { animate: false });
}

export function focusRestaurant(id: string, zoom = 15) {
  if (!map) return;
  const m = restaurantMarkers.get(id);
  if (!m) return;
  map.setView(m.getLatLng(), zoom, { animate: true });
  m.openPopup();
}

export function focusNearest(restaurants: Restaurant[], userPos: LatLon | null, zoom = 15): string | null {
  if (!map || !userPos || restaurants.length === 0) return null;

  let bestId: string | null = null;
  let bestD = Number.POSITIVE_INFINITY;

  for (const r of restaurants) {
    const c = r.location?.coordinates;
    if (!c) continue;
    const d = haversineMeters({ lat: userPos.lat, lon: userPos.lon }, { lat: c[1], lon: c[0] });
    if (d < bestD) {
      bestD = d;
      bestId = r._id;
    }
  }
  if (bestId) focusRestaurant(bestId, zoom);
  return bestId;
}
