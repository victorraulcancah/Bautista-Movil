import { API_BASE_URL } from '@/constants/api';

export interface Branding {
  logo: string | null;
  background: string | null;
  nombre: string;
}

const FALLBACK: Branding = { logo: null, background: null, nombre: 'Sistema Educativo' };
const STORAGE_BASE = API_BASE_URL.replace('/api', '/storage/');

function toAbsoluteUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  return `${STORAGE_BASE}${path}`;
}

function fetchWithTimeout(url: string, ms: number): Promise<Response> {
  return Promise.race([
    fetch(url, { headers: { Accept: 'application/json' } }),
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('timeout')), ms)
    ),
  ]);
}

export async function getBranding(): Promise<Branding> {
  try {
    const response = await fetchWithTimeout(`${API_BASE_URL}/branding`, 10000);
    if (!response.ok) return FALLBACK;
    const data = await response.json();
    return {
      ...data,
      logo: toAbsoluteUrl(data.logo),
      background: toAbsoluteUrl(data.background),
    };
  } catch {
    return FALLBACK;
  }
}
