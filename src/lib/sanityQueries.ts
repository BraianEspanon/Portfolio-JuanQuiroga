import type { PortfolioData } from '@/types/portfolio';
import { PORTFOLIO_DATA_QUERY } from './portfolioQuery';
import { sanityClient } from './sanityClient';

export { PORTFOLIO_DATA_QUERY };

export const EMPTY_PORTFOLIO_DATA: PortfolioData = {
  projects: [],
  services: [],
  siteSettings: null,
};

export async function fetchPortfolioData(): Promise<PortfolioData> {
  if (!sanityClient) {
    return EMPTY_PORTFOLIO_DATA;
  }

  const result = await sanityClient.fetch<Partial<PortfolioData> | null>(
    PORTFOLIO_DATA_QUERY,
  );

  return {
    projects: result?.projects ?? [],
    services: result?.services ?? [],
    siteSettings: result?.siteSettings ?? null,
  };
}
