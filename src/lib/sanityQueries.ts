import type { PortfolioData } from '@/types/portfolio';
import { sanityClient } from './sanityClient';

/**
 * Consulta GROQ consolidada: obtiene proyectos, servicios y configuración global
 * en una única petición HTTP cacheada contra Sanity APICDN.
 */
export const PORTFOLIO_DATA_QUERY = /* groq */ `{
  "projects": *[_type == "project"] | order(orderRank asc, _createdAt desc) {
    _id,
    title,
    category,
    role,
    reelGroup-> {
      _id,
      title,
      showTitle,
      orderRank
    },
    thumbnail,
    "videoFileUrl": videoFile.asset->url,
    externalVideoUrl,
    orderRank
  },
  "services": *[_type == "service"] | order(orderRank asc, _createdAt asc) {
    _id,
    title,
    description,
    orderRank
  },
  "siteSettings": *[_type == "siteSettings"][0] {
    avatar,
    heroTitle,
    heroSubtitle,
    archiveUrl,
    whatsappNumber,
    email,
    socialLinks[] {
      _key,
      platform,
      label,
      url
    },
    seo {
      metaDescription,
      ogImage
    }
  }
}`;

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
