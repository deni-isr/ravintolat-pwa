import {apiURL} from './variables';
import {fetchJSON} from './fetch';
import type {Restaurant, ViewMode} from './types';
import {renderList, reloadMenusInView} from './features/menus';
import { initMap, setRestaurants as mapSetRestaurants, setUserLocation, fitToAll, focusNearest } from './map/leaflet';
import { state } from './state';

const yearEl   = document.querySelector<HTMLSpanElement>('#year')!;
const citySel  = document.querySelector<HTMLSelectElement>('#citySelect')!;
const provSel  = document.querySelector<HTMLSelectElement>('#providerSelect')!;
const searchEl = document.querySelector<HTMLInputElement>('#searchInput')!;
const geoNote  = document.querySelector<HTMLElement>('#geoNote')!;
const menuToggles = Array.from(document.querySelectorAll<HTMLButtonElement>('.chip[data-menu]'));

function populateFilters(restaurants: Restaurant[]) {
  const cities = [...new Set(restaurants.map(r => r.city).filter(Boolean))].sort();
  const providers = [...new Set(restaurants.map(r => r.company).filter(Boolean))].sort();

  for (const c of cities) {
    const opt = document.createElement('option');
    opt.value = c; opt.textContent = c;
    citySel.appendChild(opt);
  }
  for (const p of providers) {
    const opt = document.createElement('option');
    const cities: string[] = [...new Set(
      state.restaurants.map((r) => r.city).filter((c): c is string => Boolean(c))
    )].sort();


    provSel.appendChild(opt);
  }
}

function applyFilters() {
  const q = searchEl.value.trim().toLowerCase();
  const city = citySel.value;
  const prov = provSel.value;

  state.filtered = state.restaurants.filter(r => {
    const okQ = !q || r.name.toLowerCase().includes(q);
    const okCity = !city || r.city === city;
    const okProv = !prov || r.company === prov;
    return okQ && okCity && okProv;
  });

  renderList();
  mapSetRestaurants(state.filtered);
  fitToAll();
}

function initToggles() {
  menuToggles.forEach(btn => {
    btn.addEventListener('click', () => {
      menuToggles.forEach(b => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      state.view = btn.dataset.menu as ViewMode; // 'day' | 'week'
      reloadMenusInView();
    });
  });
}

// ===== Init =====
async function init() {
  yearEl.textContent = String(new Date().getFullYear());

  try {
    const restaurants = await fetchJSON<Restaurant[]>(`${apiURL}/restaurants`);
    restaurants.sort((a, b) => a.name.localeCompare(b.name));
    state.restaurants = restaurants;
    state.filtered = restaurants;
    populateFilters(restaurants);
  } catch (err) {
    console.error(err);
    document.querySelector('#restaurantsList')!.innerHTML = '<p>Virhe ravintoloiden luonnissa.</p>';
  }

  [citySel, provSel].forEach(el => el.addEventListener('change', applyFilters));
  searchEl.addEventListener('input', applyFilters);

  initToggles();

  renderList();

  initMap('map');
  mapSetRestaurants(state.filtered);
  fitToAll();

  if ('geolocation' in navigator) {
    navigator.geolocation.getCurrentPosition(
      pos => {
        state.userPos = { lat: pos.coords.latitude, lon: pos.coords.longitude };
        setUserLocation(state.userPos);
        const nearestId = focusNearest(state.filtered, state.userPos, 15);
      },
      () => { geoNote.hidden = false; },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
      
    );
  } else {
    geoNote.hidden = false;
  }

  if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/service-worker.js").catch(console.error);
}


}

init();