import type { SiteSettings, SocialPlatform } from '@/types/portfolio';
import { buildWhatsAppUrl } from '@/lib/videoUtils';

export const WHATSAPP_DEFAULT_MESSAGE =
  'Hola Juan! Vi tu portfolio y me gustaría consultarte por un proyecto audiovisual.';

export type SectionId = 'reels' | 'cortometrajes' | 'servicios';

export interface NavSectionItem {
  id: SectionId;
  label: string;
}

export interface ContactLinkItem {
  key: string;
  platform: SocialPlatform | 'email';
  label: string;
  href: string;
  external: boolean;
}

export interface HeaderContactConfig {
  primaryCta: ContactLinkItem | null;
  quickLinks: ContactLinkItem[];
  allLinks: ContactLinkItem[];
  emailAddress: string | null;
}

interface BuildSectionLinksInput {
  hasReels: boolean;
  hasShortFilms: boolean;
  hasServices: boolean;
}

/**
 * Devuelve las secciones visibles en la navegación del header,
 * ocultando automáticamente aquellas sin contenido publicado en Sanity.
 */
export function buildSectionLinks({
  hasReels,
  hasShortFilms,
  hasServices,
}: BuildSectionLinksInput): NavSectionItem[] {
  const items: NavSectionItem[] = [];

  if (hasReels) {
    items.push({ id: 'reels', label: 'Reels' });
  }
  if (hasShortFilms) {
    items.push({ id: 'cortometrajes', label: 'Cortometrajes' });
  }
  if (hasServices) {
    items.push({ id: 'servicios', label: 'Servicios' });
  }

  return items;
}

/**
 * Extrae el nombre corto de marca a partir del heroTitle de Sanity
 * (ej. "Juan Quiroga - Filmmaker & Editor de Video" -> "Juan Quiroga").
 */
export function extractBrandName(heroTitle?: string): string {
  const trimmed = heroTitle?.trim();
  if (!trimmed) return 'Juan Quiroga';

  const [firstPart] = trimmed.split(/\s+[-–—|]\s+/);
  const candidate = firstPart?.trim();
  return candidate && candidate.length > 0 ? candidate : trimmed;
}

/**
 * Extrae una dirección de correo limpia desde siteSettings.email o un mailto: en socialLinks.
 */
export function extractEmailAddress(settings: SiteSettings | null): string | null {
  const direct = settings?.email?.trim();
  if (direct) return direct;

  for (const item of settings?.socialLinks ?? []) {
    const url = item.url?.trim();
    if (url?.toLowerCase().startsWith('mailto:')) {
      const address = url.slice('mailto:'.length).split('?')[0]?.trim();
      if (address) return address;
    }
  }

  return null;
}

/**
 * Consolida redes sociales, WhatsApp y Email de Sanity sin duplicados.
 * Reutilizado por el Header y el Footer.
 */
export function buildContactLinks(settings: SiteSettings | null): ContactLinkItem[] {
  const links: ContactLinkItem[] = [];

  for (const item of settings?.socialLinks ?? []) {
    const href = item.url?.trim();
    const label = item.label?.trim();
    if (!href || !label) continue;

    const isMailto = href.toLowerCase().startsWith('mailto:');
    links.push({
      key: item._key ?? `${item.platform}-${href}`,
      platform: isMailto ? 'email' : item.platform,
      label,
      href,
      external: !isMailto,
    });
  }

  const hasWhatsAppInSocials = links.some((item) => item.platform === 'whatsapp');
  if (settings?.whatsappNumber?.trim() && !hasWhatsAppInSocials) {
    links.push({
      key: 'contact-whatsapp',
      platform: 'whatsapp',
      label: 'WhatsApp',
      href: buildWhatsAppUrl(settings.whatsappNumber.trim()),
      external: true,
    });
  }

  const hasEmailInSocials = links.some((item) => item.platform === 'email');
  if (settings?.email?.trim() && !hasEmailInSocials) {
    links.push({
      key: 'contact-email',
      platform: 'email',
      label: 'Email',
      href: `mailto:${settings.email.trim()}`,
      external: false,
    });
  }

  return links;
}

/**
 * Resuelve los contactos del Header:
 * - CTA principal ("Contactame") priorizando WhatsApp (con mensaje precargado) y fallback a Email.
 * - Íconos rápidos (Email primero + redes sociales), evitando duplicar el canal ya usado en el CTA.
 */
export function resolveHeaderContacts(settings: SiteSettings | null): HeaderContactConfig {
  const allLinks = buildContactLinks(settings);
  const emailAddress = extractEmailAddress(settings);

  const whatsappSocial = allLinks.find((item) => item.platform === 'whatsapp');
  const emailLink = allLinks.find((item) => item.platform === 'email');

  let primaryCta: ContactLinkItem | null = null;
  let ctaPlatformUsed: 'whatsapp' | 'email' | null = null;

  if (settings?.whatsappNumber?.trim()) {
    primaryCta = {
      key: 'header-cta-whatsapp',
      platform: 'whatsapp',
      label: 'Contactame',
      href: buildWhatsAppUrl(settings.whatsappNumber.trim(), WHATSAPP_DEFAULT_MESSAGE),
      external: true,
    };
    ctaPlatformUsed = 'whatsapp';
  } else if (whatsappSocial) {
    primaryCta = {
      ...whatsappSocial,
      key: 'header-cta-whatsapp',
      label: 'Contactame',
    };
    ctaPlatformUsed = 'whatsapp';
  } else if (emailLink) {
    primaryCta = {
      ...emailLink,
      key: 'header-cta-email',
      label: 'Contactame',
    };
    ctaPlatformUsed = 'email';
  }

  const remaining = allLinks.filter((item) => item.platform !== ctaPlatformUsed);

  // Prioriza el ícono de Email al inicio de los accesos rápidos para visibilidad directa de contacto
  const quickLinks = [...remaining].sort((a, b) => {
    if (a.platform === 'email' && b.platform !== 'email') return -1;
    if (b.platform === 'email' && a.platform !== 'email') return 1;
    return 0;
  });

  return {
    primaryCta,
    quickLinks,
    allLinks,
    emailAddress,
  };
}

export const HEADER_FADE_START_Y = 24;
export const HEADER_FADE_END_Y = 240;

export interface HeaderScrollFadeOptions {
  startY?: number;
  endY?: number;
  maxOffsetY?: number;
}

export interface HeaderScrollFade {
  /** Opacidad continua en [0, 1] determinada únicamente por la posición vertical del scroll */
  opacity: number;
  /** Desplazamiento vertical sutil en px sincronizado con el scroll */
  translateY: number;
  /** Indica si el header debe recibir eventos de puntero */
  isInteractive: boolean;
}

/**
 * Calcula de forma determinista el desvanecimiento del header en función de scrollY.
 * En el mismo punto de scroll devuelve siempre exactamente la misma opacidad y posición.
 */
export function computeHeaderScrollFade(
  scrollY: number,
  options: HeaderScrollFadeOptions = {},
): HeaderScrollFade {
  const startY = options.startY ?? HEADER_FADE_START_Y;
  const endY = options.endY ?? HEADER_FADE_END_Y;
  const maxOffsetY = options.maxOffsetY ?? -18;

  const safeY = Math.max(0, scrollY);
  if (safeY <= startY || endY <= startY) {
    return { opacity: 1, translateY: 0, isInteractive: true };
  }

  if (safeY >= endY) {
    return { opacity: 0, translateY: maxOffsetY, isInteractive: false };
  }

  const progress = (safeY - startY) / (endY - startY);
  // Smoothstep cúbico para entrada y salida sin cortes bruscos
  const eased = progress * progress * (3 - 2 * progress);
  const opacity = 1 - eased;

  return {
    opacity,
    translateY: maxOffsetY * eased,
    isInteractive: opacity > 0.05,
  };
}
