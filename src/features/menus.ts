import type {Restaurant, LatLon} from '../types';
import {state} from '../state';
import {haversineMeters} from '../utils';
import {restaurantCard} from '../ui/components';

const listEl = document.querySelector<HTMLDivElement>('#restaurantsList')!;

function nearestId(): string | null {
  if (!state.userPos || state.filtered.length === 0) return null;
  let best: string | null = null;
  let bestD = Number.POSITIVE_INFINITY;

  for (const r of state.filtered) {
    const coords = r.location?.coordinates;
    if (!coords) continue;
    const d = haversineMeters(
      { lat: state.userPos!.lat, lon: state.userPos!.lon },
      { lat: coords[1],          lon: coords[0] }
    );
    if (d < bestD) { bestD = d; best = r._id; }
  }
  return best;
}

export function renderList() {
  listEl.innerHTML = '';
  const near = nearestId();

  for (const r of state.filtered) {
    const card = restaurantCard(r);
    if (near && r._id === near) {
      (card as HTMLElement).style.outline = '2px solid var(--brand)';
      (card as HTMLElement).style.outlineOffset = '2px';
    }
    listEl.appendChild(card);
  }
}

export function reloadMenusInView() {
  listEl.querySelectorAll<HTMLElement>('.card').forEach((card) => {
    (card as any)._reloadMenu?.();
  });
}
