export interface SanityConfig {
  projectId: string;
  dataset: string;
  apiVersion: string;
}

const projectId = import.meta.env.VITE_SANITY_PROJECT_ID?.trim() || '';
const dataset = import.meta.env.VITE_SANITY_DATASET?.trim() || 'production';
const API_VERSION = '2026-01-01';

export const isSanityConfigured = Boolean(projectId);

/**
 * Configuración pública de solo lectura contra Sanity APICDN.
 * Es null cuando las variables VITE_SANITY_* aún no están configuradas.
 */
export const sanityConfig: SanityConfig | null = projectId
  ? {
      projectId,
      dataset,
      apiVersion: API_VERSION,
    }
  : null;

/**
 * Ejecuta una consulta GROQ pública contra Sanity APICDN usando `fetch` nativo,
 * evitando incluir `@sanity/client` y `rxjs` en el bundle del navegador.
 */
export async function fetchSanityQuery<T>(query: string, signal?: AbortSignal): Promise<T | null> {
  if (!sanityConfig) {
    return null;
  }

  const url = `https://${sanityConfig.projectId}.apicdn.sanity.io/v${sanityConfig.apiVersion}/data/query/${encodeURIComponent(sanityConfig.dataset)}?query=${encodeURIComponent(query)}`;

  const response = await fetch(url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal,
  });

  if (!response.ok) {
    throw new Error(`Sanity APICDN respondió HTTP ${response.status}`);
  }

  const payload = (await response.json()) as { result?: T | null };
  return payload.result ?? null;
}
