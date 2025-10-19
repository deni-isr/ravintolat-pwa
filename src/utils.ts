import type {LatLon, Course, DailyMenu, WeeklyMenu} from './types';

export function haversineMeters(a: LatLon, b: LatLon): number {
  const R = 6371e3;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const φ1 = toRad(a.lat), φ2 = toRad(b.lat);
  const Δφ = toRad(b.lat - a.lat);
  const Δλ = toRad(b.lon - a.lon);
  const s = Math.sin(Δφ / 2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

export function normalizeCoursesFromDaily(data: DailyMenu): Course[] {
  return Array.isArray(data?.courses) ? data.courses : [];
}

export function normalizeCoursesFromWeekly(data: WeeklyMenu): Course[] {
  const days = Array.isArray(data?.days) ? data.days : [];
  if (days.length === 0) return [];
  const today = new Date().toISOString().slice(0, 10);
  const chosen = days.find(d => (d.date ?? '').startsWith(today)) ?? days[0];
  return Array.isArray(chosen?.courses) ? chosen!.courses! : [];
}

export function dietsToIcons(diets: string[] | string | undefined): string {
  const arr = typeof diets === 'string' ? diets.split(',') : diets ?? [];
  const clean = arr.filter(d => d && d !== '*' && d !== 'A');
  return clean.map(d => {
    if (d === 'Veg') return '🥗';
    if (d === 'G')   return '🌿';
    return '🔹';
  }).join(' ');
}
