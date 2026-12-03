export type ProjectCategory = 'reel' | 'shortfilm';

export interface SanityImageAsset {
  _type: 'image';
  asset: {
    _ref: string;
    _type: 'reference';
  };
  hotspot?: {
    x: number;
    y: number;
    height: number;
    width: number;
  };
  crop?: {
    top: number;
    bottom: number;
    left: number;
    right: number;
  };
  alt?: string;
}

export interface ReelGroup {
  _id: string;
  title: string;
  showTitle?: boolean;
  orderRank?: string;
}

export interface Project {
  _id: string;
  title: string;
  category: ProjectCategory;
  role?: string;
  reelGroup?: ReelGroup | null;
  thumbnail: SanityImageAsset;
  /** URL directa de MP4/WebM alojado en Sanity CDN (o R2 en el futuro) */
  videoFileUrl?: string;
  /** URL externa de YouTube / Vimeo para cortometrajes y piezas largas */
  externalVideoUrl?: string;
  orderRank?: string;
}

export interface Service {
  _id: string;
  title: string;
  description?: string;
  orderRank?: string;
}

export type SocialPlatform =
  | 'instagram'
  | 'whatsapp'
  | 'behance'
  | 'youtube'
  | 'linkedin'
  | 'vimeo'
  | 'other';

export interface SocialLink {
  _key?: string;
  platform: SocialPlatform;
  label: string;
  url: string;
}

export interface SeoSettings {
  metaDescription?: string;
  ogImage?: SanityImageAsset;
}

export interface SiteSettings {
  avatar?: SanityImageAsset;
  heroTitle: string;
  heroSubtitle: string;
  archiveUrl?: string;
  whatsappNumber?: string;
  email?: string;
  socialLinks?: SocialLink[];
  seo?: SeoSettings;
}

export interface PortfolioData {
  projects: Project[];
  services: Service[];
  siteSettings: SiteSettings | null;
}
