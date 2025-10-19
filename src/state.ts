import type {Restaurant, ViewMode, LatLon} from './types';

const FAVS_KEY = 'favs';

export const state = {
  restaurants: [] as Restaurant[],
  filtered: [] as Restaurant[],
  favourites: new Set<string>(JSON.parse(localStorage.getItem(FAVS_KEY) || '[]')),
  view: 'day' as ViewMode,
  userPos: null as LatLon | null,
};

export function saveFavourites() {
  localStorage.setItem(FAVS_KEY, JSON.stringify([...state.favourites]));
}
