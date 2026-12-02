import { createClient, type SanityClient } from '@sanity/client';

const projectId = import.meta.env.VITE_SANITY_PROJECT_ID?.trim();
const dataset = import.meta.env.VITE_SANITY_DATASET?.trim() || 'production';

export const isSanityConfigured = Boolean(projectId);

/**
 * Cliente de lectura pública contra Sanity APICDN (useCdn: true).
 * Es null cuando las variables VITE_SANITY_* aún no están configuradas.
 */
export const sanityClient: SanityClient | null = projectId
  ? createClient({
      projectId,
      dataset,
      apiVersion: '2026-01-01',
      useCdn: true,
    })
  : null;
