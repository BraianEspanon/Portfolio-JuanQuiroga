import { useEffect, useState } from 'react';
import type { PortfolioData } from '@/types/portfolio';
import { isSanityConfigured } from '@/lib/sanityClient';
import { EMPTY_PORTFOLIO_DATA, fetchPortfolioData } from '@/lib/sanityQueries';

interface UsePortfolioDataState {
  data: PortfolioData;
  loading: boolean;
  error: string | null;
  isConfigured: boolean;
}

export function usePortfolioData(): UsePortfolioDataState {
  const [data, setData] = useState<PortfolioData>(EMPTY_PORTFOLIO_DATA);
  const [loading, setLoading] = useState<boolean>(isSanityConfigured);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isSanityConfigured) {
      return;
    }

    let cancelled = false;

    fetchPortfolioData()
      .then((result) => {
        if (cancelled) return;
        setData(result);
        setError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const message =
          err instanceof Error ? err.message : 'No se pudieron cargar los datos del CMS.';
        setError(message);
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return {
    data,
    loading,
    error,
    isConfigured: isSanityConfigured,
  };
}
