import type {Restaurant, Course} from '../types';
import {dietsToIcons} from '../utils';
import {state, saveFavourites} from '../state';
import {apiURL} from '../variables';
import {fetchJSON} from '../fetch';
import {normalizeCoursesFromDaily, normalizeCoursesFromWeekly} from '../utils';

function courseListHTML(rows: Course[]): string {
  if (!rows.length) return 'Ei listaa tälle näkymälle.';
  return rows.map(c => {
    const icons = dietsToIcons(c.diets);
    return `<div><strong>${c.name ?? ''}</strong> — ${c.price ?? ''} <span class="muted">${icons}</span></div>`;
  }).join('');
}

export function restaurantCard(r: Restaurant): HTMLElement {
  const isFav = state.favourites.has(r._id);
  const card = document.createElement('article');
  card.className = 'card';
  card.dataset.id = r._id;

  card.innerHTML = `
    <div class="card-header">
      <div>
        <h3>${r.name}</h3>
        <div class="muted">${r.address}, ${r.city}</div>
      </div>
      <div class="actions">
        <span class="badge">${r.company ?? '—'}</span>
        <button class="icon-btn fav-btn" aria-label="Suosikki" title="Suosikki">
          ${isFav ? '★' : '☆'}
        </button>
      </div>
    </div>
    <div class="menu" data-menu></div>
  `;

  // fav
  const favBtn = card.querySelector<HTMLButtonElement>('.fav-btn')!;
  if (isFav) favBtn.classList.add('active');
  favBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (state.favourites.has(r._id)) {
      state.favourites.delete(r._id);
      favBtn.classList.remove('active');
      favBtn.textContent = '☆';
    } else {
      state.favourites.add(r._id);
      favBtn.classList.add('active');
      favBtn.textContent = '★';
    }
    saveFavourites();
  });

  const menuBox = card.querySelector<HTMLDivElement>('[data-menu]')!;

  const loadMenu = async () => {
    menuBox.textContent = 'Ladataan...';
    try {
      const endpoint =
        state.view === 'day'
          ? `${apiURL}/restaurants/daily/${r._id}/fi`
          : `${apiURL}/restaurants/weekly/${r._id}/fi`;

      if (state.view === 'day') {
        const data = await fetchJSON<{ courses?: Course[] }>(endpoint);
        const rows = normalizeCoursesFromDaily(data);
        menuBox.innerHTML = courseListHTML(rows);
      } else {
        const data = await fetchJSON<{ days?: { date?: string; courses?: Course[] }[] }>(endpoint);
        const rows = normalizeCoursesFromWeekly(data);
        menuBox.innerHTML = courseListHTML(rows);
      }
    } catch (err) {
      console.error(err);
      menuBox.textContent = 'Virhe ladattaessa ruokalistaa.';
    }
  };

  // первая загрузка
  loadMenu();
  // «публичный» перезагрузчик
  (card as any)._reloadMenu = loadMenu;

  return card;
}
