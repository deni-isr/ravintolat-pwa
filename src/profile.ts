type FavID = string;
type RestaurantsCacheItem = { id: string; name: string; city?: string; provider?: string };

type LocalUser = {
  name?: string;
  email?: string;
  avatarDataUrl?: string;
  favorites?: FavID[];
};

const LS_USER = 'user';
const LS_USER_BY_EMAIL_PREFIX = 'user:';
const LS_FAVS = 'favs';
const LS_RESTAURANTS_CACHE = 'restaurantsCache';

// ---- DOM ----
const yearEl = document.querySelector<HTMLSpanElement>('#year')!;
const profileName = document.querySelector<HTMLInputElement>('#profileName')!;
const profileEmail = document.querySelector<HTMLInputElement>('#profileEmail')!;
const profileImage = document.querySelector<HTMLInputElement>('#profileImage')!;
const profilePreview = document.querySelector<HTMLImageElement>('#profilePreview')!;
const saveProfileBtn = document.querySelector<HTMLButtonElement>('#saveProfileBtn')!;
const logoutBtn = document.querySelector<HTMLButtonElement>('#logoutBtn')!;
const deleteAccountBtn = document.querySelector<HTMLButtonElement>('#deleteAccountBtn')!;

const favoritesList = document.querySelector<HTMLDivElement>('#favoritesList')!;
const noFavs = document.querySelector<HTMLParagraphElement>('#noFavs')!;

function getRestaurantsCache(): RestaurantsCacheItem[] {
  try {
    const raw = localStorage.getItem(LS_RESTAURANTS_CACHE);
    return raw ? (JSON.parse(raw) as RestaurantsCacheItem[]) : [];
  } catch { return []; }
}

function loadUser(): LocalUser | null {
  try {
    const raw = localStorage.getItem(LS_USER);
    return raw ? (JSON.parse(raw) as LocalUser) : null;
  } catch { return null; }
}

function saveUser(u: LocalUser | null) {
  if (u) localStorage.setItem(LS_USER, JSON.stringify(u));
  else localStorage.removeItem(LS_USER);
}

function getFavsSet(): Set<string> {
  try {
    return new Set<string>(JSON.parse(localStorage.getItem(LS_FAVS) || '[]'));
  } catch { return new Set(); }
}

function setFavsFromSet(s: Set<string>) {
  localStorage.setItem(LS_FAVS, JSON.stringify([...s]));
}

let USER: LocalUser | null = null;

function syncFavoritesFromLocalStorageToUser() {
  if (!USER) return;
  const favs = getFavsSet();
  USER.favorites = [...favs];
  saveUser(USER);
}
function syncFavoritesFromUserToLocalStorage() {
  const favs = new Set<string>(USER?.favorites || []);
  setFavsFromSet(favs);
}

// ---- UI ----
function renderFavorites() {
  favoritesList.innerHTML = '';
  const cache = getRestaurantsCache();
  const favIds = USER?.favorites || [];

  if (!favIds.length) {
    noFavs.hidden = false;
    return;
  }
  noFavs.hidden = true;

  for (const id of favIds) {
    const r = cache.find(x => x.id === id);

    const card = document.createElement('article');
    card.className = 'card';

    const header = document.createElement('div');
    header.className = 'card-header';

    const title = document.createElement('div');
    title.innerHTML = r
      ? `<h3>${r.name}</h3><div class="muted">${r.city ?? ''} · ${r.provider ?? ''}</div>`
      : `<h3>Tuntematon ravintola</h3><div class="muted">—</div>`;

    const actions = document.createElement('div');
    actions.className = 'actions';
    const rem = document.createElement('button');
    rem.className = 'icon-btn active';
    rem.textContent = '♥';
    rem.title = 'Poista suosikeista';
    rem.addEventListener('click', () => {
      USER!.favorites = (USER!.favorites || []).filter(x => x !== id);
      saveUser(USER);
      syncFavoritesFromUserToLocalStorage();
      renderFavorites();
    });

    actions.appendChild(rem);
    header.appendChild(title);
    header.appendChild(actions);

    const info = document.createElement('div');
    info.className = 'menu';
    info.textContent = 'Katso päivän/viikon ruokalistat etusivulta.';

    card.appendChild(header);
    card.appendChild(info);
    favoritesList.appendChild(card);
  }
}

function initProfile() {
  yearEl.textContent = String(new Date().getFullYear());


  USER = loadUser() ?? { name: '', email: '', avatarDataUrl: '', favorites: [] };
  if (!USER.favorites || USER.favorites.length === 0) {
    syncFavoritesFromLocalStorageToUser();
  }

  profileName.value = USER.name || '';
  profileEmail.value = USER.email || '';
  if (USER.avatarDataUrl) profilePreview.src = USER.avatarDataUrl;

  renderFavorites();
}

// ---- events ----
profileImage.addEventListener('change', (e) => {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    profilePreview.src = String(reader.result || '');
    if (!USER) USER = {};
    USER.avatarDataUrl = String(reader.result || '');
    saveUser(USER);
  };
  reader.readAsDataURL(file);
});

saveProfileBtn.addEventListener('click', (e) => {
  e.preventDefault();
  if (!USER) USER = {};
  USER.name = profileName.value.trim();
  saveUser(USER);
  alert('Tallennettu.');
});

logoutBtn.addEventListener('click', (e) => {
  e.preventDefault();
  USER = null;
  saveUser(null);
  alert('Uloskirjautuminen onnistui.');
  window.location.href = '/index.html';
});

deleteAccountBtn.addEventListener('click', (e) => {
  e.preventDefault();
  if (!confirm('Poistetaanko tili? Tätä ei voi perua.')) return;
  const email = profileEmail.value.trim();
  if (email) localStorage.removeItem(LS_USER_BY_EMAIL_PREFIX + email);
  localStorage.removeItem(LS_USER);
  alert('Tili poistettu.');
  window.location.href = '/index.html';
});

initProfile();