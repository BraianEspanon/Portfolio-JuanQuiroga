import { useEffect, useState } from 'react';
import type { PortfolioData } from '@/types/portfolio';
import { isSanityConfigured } from '@/lib/sanityClient';
import { EMPTY_PORTFOLIO_DATA, fetchPortfolioData } from '@/lib/sanityQueries';
import { PORTFOLIO_DATA_SCRIPT_ID } from '@/lib/seo';

interface UsePortfolioDataState {
  data: PortfolioData;
  loading: boolean;
  error: string | null;
  isConfigured: boolean;
}

function readPreloadedPortfolioData(): PortfolioData | null {
  if (typeof document === 'undefined') return null;

  const scriptEl = document.getElementById(PORTFOLIO_DATA_SCRIPT_ID);
  const raw = scriptEl?.textContent?.trim();
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as Partial<PortfolioData> | null;
    if (!parsed || typeof parsed !== 'object') return null;

    return {
      projects: Array.isArray(parsed.projects) ? parsed.projects : [],
      services: Array.isArray(parsed.services) ? parsed.services : [],
      siteSettings: parsed.siteSettings ?? null,
    };
  } catch {
    return null;
  }
}

export function usePortfolioData(): UsePortfolioDataState {
  const [initialSnapshot] = useState<PortfolioData | null>(() => readPreloadedPortfolioData());
  const [data, setData] = useState<PortfolioData>(() => initialSnapshot ?? EMPTY_PORTFOLIO_DATA);
  const [loading, setLoading] = useState<boolean>(
    () => isSanityConfigured && initialSnapshot === null,
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isSanityConfigured) {
      return;
    }

    const controller = new AbortController();

    fetchPortfolioData(controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        setData(result);
        setError(null);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        // Si ya tenemos el snapshot prerrenderizado en build, evitamos degradar la vista con error.
        if (initialSnapshot) return;

        const message =
          err instanceof Error ? err.message : 'No se pudieron cargar los datos del CMS.';
        setError(message);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [initialSnapshot]);

  return {
    data,
    loading,
    error,
    isConfigured: isSanityConfigured,
  };
}
