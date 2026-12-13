import type { PortfolioData } from '@/types/portfolio';
import { PORTFOLIO_DATA_QUERY } from './portfolioQuery';
import { fetchSanityQuery, isSanityConfigured } from './sanityClient';

export { PORTFOLIO_DATA_QUERY };

export const EMPTY_PORTFOLIO_DATA: PortfolioData = {
  projects: [],
  services: [],
  siteSettings: null,
};

export async function fetchPortfolioData(signal?: AbortSignal): Promise<PortfolioData> {
  if (!isSanityConfigured) {
    return EMPTY_PORTFOLIO_DATA;
  }

  const result = await fetchSanityQuery<Partial<PortfolioData>>(PORTFOLIO_DATA_QUERY, signal);

  return {
    projects: result?.projects ?? [],
    services: result?.services ?? [],
    siteSettings: result?.siteSettings ?? null,
  };
}
