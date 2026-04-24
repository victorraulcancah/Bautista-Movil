import { API_BASE_URL } from '@/constants/api';

export interface Branding {
  logo: string | null;
  background: string | null;
  nombre: string;
}

const FALLBACK: Branding = { logo: null, background: null, nombre: 'Sistema Educativo' };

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
    return await response.json();
  } catch {
    return FALLBACK;
  }
}
