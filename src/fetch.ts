export async function fetchJSON<T>(url: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(url, options);
  const json = await res.json();
  if (!res.ok) {
    const msg = (json?.error ?? json?.message ?? res.statusText) || `HTTP ${res.status}`;
    throw new Error(String(msg));
  }
  return json as T;
}
