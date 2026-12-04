import type { PortfolioData, Project, SiteSettings } from '../types/portfolio';

export const DEFAULT_SITE_URL = 'https://juanquiroga.com.ar';
export const SITE_NAME = 'Juan Quiroga';
export const DEFAULT_TITLE = 'Juan Quiroga – Filmmaker & Editor de Video';
export const DEFAULT_HERO_SUBTITLE =
  'Filmmaker, editor de video y diseñador de sonido con prioridad en narrativas visuales.';
export const DEFAULT_DESCRIPTION =
  'Portfolio audiovisual de Juan Quiroga — Filmmaker, editor de video y diseñador de sonido con prioridad en narrativas visuales.';
export const DEFAULT_JOB_TITLES = ['Filmmaker', 'Editor de Video', 'Diseñador de Sonido'];
export const DEFAULT_KNOWS_ABOUT = [
  'Producción audiovisual',
  'Edición de video',
  'Reels para redes sociales',
  'Diseño de sonido',
  'Postproducción y montaje',
];

export const PORTFOLIO_DATA_SCRIPT_ID = '__PORTFOLIO_DATA__';
export const SEO_HEAD_START_MARKER = '<!-- SEO_HEAD_START -->';
export const SEO_HEAD_END_MARKER = '<!-- SEO_HEAD_END -->';

export interface SeoBuildOptions {
  siteUrl?: string;
  ogImageUrl?: string | null;
  avatarUrl?: string | null;
  noIndex?: boolean;
  includeBootstrapData?: boolean;
}

export interface ResolvedSeoMetadata {
  siteUrl: string;
  canonicalUrl: string;
  title: string;
  description: string;
  robots: string;
  ogImageUrl: string | null;
  ogImageWidth: number | null;
  ogImageHeight: number | null;
  twitterCard: 'summary_large_image' | 'summary';
  sameAs: string[];
  knowsAbout: string[];
}

export function normalizeSiteUrl(rawUrl?: string): string {
  const trimmed = rawUrl?.trim();
  if (!trimmed) return DEFAULT_SITE_URL;
  return trimmed.replace(/\/+$/, '');
}

export function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function serializeJsonForHtmlScript(value: unknown): string {
  return JSON.stringify(value)
    .replaceAll('<', '\\u003c')
    .replaceAll('>', '\\u003e')
    .replaceAll('&', '\\u0026')
    .replaceAll('\u2028', '\\u2028')
    .replaceAll('\u2029', '\\u2029');
}

function collectSameAsUrls(settings: SiteSettings | null): string[] {
  const seen = new Set<string>();
  const urls: string[] = [];

  for (const link of settings?.socialLinks ?? []) {
    const trimmed = link.url?.trim();
    if (!trimmed) continue;
    if (!/^https?:\/\//i.test(trimmed)) continue;
    if (!seen.has(trimmed)) {
      seen.add(trimmed);
      urls.push(trimmed);
    }
  }

  return urls;
}

export function resolveSeoMetadata(
  data: PortfolioData,
  options: SeoBuildOptions = {},
): ResolvedSeoMetadata {
  const siteUrl = normalizeSiteUrl(options.siteUrl);
  const canonicalUrl = `${siteUrl}/`;
  const settings = data.siteSettings;

  const rawTitle = settings?.heroTitle?.trim();
  const title = rawTitle && rawTitle.length >= 12 ? rawTitle : DEFAULT_TITLE;
  const description =
    settings?.seo?.metaDescription?.trim() ||
    settings?.heroSubtitle?.trim() ||
    DEFAULT_DESCRIPTION;

  const hasDedicatedOgImage = Boolean(options.ogImageUrl);
  const resolvedImageUrl = options.ogImageUrl || options.avatarUrl || null;
  const serviceTitles = data.services
    .map((service) => service.title?.trim())
    .filter((value): value is string => Boolean(value));

  return {
    siteUrl,
    canonicalUrl,
    title,
    description,
    robots: options.noIndex ? 'noindex, nofollow' : 'index, follow',
    ogImageUrl: resolvedImageUrl,
    ogImageWidth: hasDedicatedOgImage ? 1200 : null,
    ogImageHeight: hasDedicatedOgImage ? 630 : null,
    twitterCard: hasDedicatedOgImage ? 'summary_large_image' : 'summary',
    sameAs: collectSameAsUrls(settings),
    knowsAbout: serviceTitles.length > 0 ? serviceTitles : DEFAULT_KNOWS_ABOUT,
  };
}

export function buildJsonLd(
  data: PortfolioData,
  options: SeoBuildOptions = {},
): Record<string, unknown> {
  const meta = resolveSeoMetadata(data, options);
  const settings = data.siteSettings;
  const websiteId = `${meta.siteUrl}/#website`;
  const webpageId = `${meta.siteUrl}/#webpage`;
  const personId = `${meta.siteUrl}/#person`;
  const portfolioId = `${meta.siteUrl}/#portfolio`;

  const personNode: Record<string, unknown> = {
    '@type': 'Person',
    '@id': personId,
    name: SITE_NAME,
    url: meta.canonicalUrl,
    jobTitle: DEFAULT_JOB_TITLES,
    description: meta.description,
    knowsAbout: meta.knowsAbout,
  };

  const personImage = options.avatarUrl || meta.ogImageUrl;
  if (personImage) {
    personNode.image = personImage;
  }
  if (settings?.email?.trim()) {
    personNode.email = `mailto:${settings.email.trim()}`;
  }
  if (meta.sameAs.length > 0) {
    personNode.sameAs = meta.sameAs;
  }

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'WebSite',
      '@id': websiteId,
      url: meta.canonicalUrl,
      name: SITE_NAME,
      inLanguage: 'es-AR',
      publisher: { '@id': personId },
    },
    {
      '@type': 'ProfilePage',
      '@id': webpageId,
      url: meta.canonicalUrl,
      name: meta.title,
      description: meta.description,
      inLanguage: 'es-AR',
      isPartOf: { '@id': websiteId },
      mainEntity: { '@id': personId },
    },
    personNode,
  ];

  if (data.projects.length > 0) {
    graph.push({
      '@type': 'ItemList',
      '@id': portfolioId,
      name: 'Portfolio audiovisual de Juan Quiroga',
      numberOfItems: data.projects.length,
      itemListElement: data.projects.map((project, index) => {
        const work: Record<string, unknown> = {
          '@type': 'CreativeWork',
          name: project.title,
          creator: { '@id': personId },
          genre: project.category === 'shortfilm' ? 'Cortometraje' : 'Reel audiovisual',
        };
        if (project.role?.trim()) {
          work.description = project.role.trim();
        }
        if (project.externalVideoUrl?.trim()) {
          work.url = project.externalVideoUrl.trim();
        }
        return {
          '@type': 'ListItem',
          position: index + 1,
          item: work,
        };
      }),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

export function renderSeoHeadTags(data: PortfolioData, options: SeoBuildOptions = {}): string {
  const meta = resolveSeoMetadata(data, options);
  const jsonLd = serializeJsonForHtmlScript(buildJsonLd(data, options));

  const lines: string[] = [
    `<title>${escapeHtml(meta.title)}</title>`,
    `<meta name="description" content="${escapeHtml(meta.description)}" />`,
    `<meta name="robots" content="${escapeHtml(meta.robots)}" />`,
    `<link rel="canonical" href="${escapeHtml(meta.canonicalUrl)}" />`,
    '',
    '<!-- OpenGraph / Redes Sociales -->',
    '<meta property="og:type" content="website" />',
    '<meta property="og:locale" content="es_AR" />',
    `<meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />`,
    `<meta property="og:url" content="${escapeHtml(meta.canonicalUrl)}" />`,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
  ];

  if (meta.ogImageUrl) {
    lines.push(`<meta property="og:image" content="${escapeHtml(meta.ogImageUrl)}" />`);
    if (meta.ogImageWidth && meta.ogImageHeight) {
      lines.push(`<meta property="og:image:width" content="${meta.ogImageWidth}" />`);
      lines.push(`<meta property="og:image:height" content="${meta.ogImageHeight}" />`);
    }
    lines.push(`<meta property="og:image:alt" content="${escapeHtml(meta.title)}" />`);
  }

  lines.push(
    '',
    '<!-- Twitter / X Cards -->',
    `<meta name="twitter:card" content="${meta.twitterCard}" />`,
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`,
  );

  if (meta.ogImageUrl) {
    lines.push(`<meta name="twitter:image" content="${escapeHtml(meta.ogImageUrl)}" />`);
  }

  lines.push(
    '',
    '<!-- Datos estructurados (Schema.org JSON-LD) -->',
    `<script type="application/ld+json">${jsonLd}</script>`,
  );

  return lines.join('\n    ');
}

function renderProjectListItem(project: Project): string {
  const roleHtml = project.role?.trim()
    ? `<p class="text-xs font-medium tracking-wide text-ink-muted uppercase">${escapeHtml(project.role.trim())}</p>`
    : '';
  return `<article class="rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4 text-center">${roleHtml}<h3 class="font-display text-base font-semibold text-white">${escapeHtml(project.title)}</h3></article>`;
}

/**
 * Genera un snapshot HTML semántico dentro de `#root` para que crawlers sin JS
 * (WhatsApp, LinkedIn, fase 1 de Googlebot) reciban contenido real en lugar de un div vacío.
 * React reemplaza este snapshot al montarse en el cliente.
 */
export function renderPrerenderHtml(
  data: PortfolioData,
  options: Pick<SeoBuildOptions, 'avatarUrl'> = {},
): string {
  const settings = data.siteSettings;
  const heroTitle = settings?.heroTitle?.trim() || DEFAULT_TITLE;
  const heroSubtitle = settings?.heroSubtitle?.trim() || DEFAULT_HERO_SUBTITLE;

  const reels = data.projects.filter((project) => project.category !== 'shortfilm');
  const shortFilms = data.projects.filter((project) => project.category === 'shortfilm');

  const avatarHtml = options.avatarUrl
    ? `<img src="${escapeHtml(options.avatarUrl)}" alt="${escapeHtml(settings?.avatar?.alt || SITE_NAME)}" width="144" height="144" class="size-32 rounded-full border-2 border-white/15 object-cover sm:size-36" />`
    : '';

  const mainSections: string[] = [];

  if (reels.length > 0) {
    mainSections.push(
      `<section id="reels" aria-labelledby="reels-heading" class="py-4">` +
        `<div class="mx-auto w-full max-w-5xl px-5 sm:px-8">` +
        `<h2 id="reels-heading" class="mb-8 text-center text-2xl font-bold tracking-tight text-white sm:text-3xl">Trabajos para Redes – Reels</h2>` +
        `<div class="grid gap-4 sm:grid-cols-3">${reels.map(renderProjectListItem).join('')}</div>` +
        `</div></section>`,
    );
  }

  if (shortFilms.length > 0) {
    mainSections.push(
      `<section id="cortometrajes" aria-labelledby="shortfilms-heading" class="py-4">` +
        `<div class="mx-auto w-full max-w-3xl px-5 sm:px-8">` +
        `<h2 id="shortfilms-heading" class="mb-8 text-center text-2xl font-bold tracking-tight text-white sm:text-3xl">Participación en cortometrajes</h2>` +
        `<div class="flex flex-col gap-4">${shortFilms.map(renderProjectListItem).join('')}</div>` +
        `</div></section>`,
    );
  }

  if (data.services.length > 0) {
    const items = data.services
      .map((service) => {
        const desc = service.description?.trim()
          ? `<p class="mt-1 text-xs text-ink-muted sm:text-sm">${escapeHtml(service.description.trim())}</p>`
          : '';
        return `<li class="rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4"><p class="font-display text-sm font-semibold text-white">${escapeHtml(service.title)}</p>${desc}</li>`;
      })
      .join('');
    mainSections.push(
      `<section id="servicios" aria-labelledby="services-heading" class="py-4">` +
        `<div class="mx-auto w-full max-w-2xl px-5 sm:px-8">` +
        `<h2 id="services-heading" class="mb-8 text-center text-2xl font-bold tracking-tight text-white sm:text-3xl">Servicios</h2>` +
        `<ul class="grid gap-3 sm:grid-cols-2">${items}</ul>` +
        `</div></section>`,
    );
  }

  if (settings?.archiveUrl?.trim()) {
    mainSections.push(
      `<section aria-labelledby="archive-heading" class="py-4 text-center">` +
        `<div class="mx-auto w-full max-w-xl px-5 sm:px-8">` +
        `<h2 id="archive-heading" class="mb-4 text-2xl font-bold tracking-tight text-white sm:text-3xl">¿Querés ver el resto de mis proyectos?</h2>` +
        `<a href="${escapeHtml(settings.archiveUrl.trim())}" target="_blank" rel="noreferrer" class="text-sm font-medium text-white underline">Ver archivo completo</a>` +
        `</div></section>`,
    );
  }

  const footerLinks = (settings?.socialLinks ?? [])
    .filter((item) => item.url?.trim() && item.label?.trim())
    .map(
      (item) =>
        `<a href="${escapeHtml(item.url.trim())}" target="_blank" rel="noreferrer" class="text-xs text-ink-muted underline">${escapeHtml(item.label.trim())}</a>`,
    );

  if (settings?.email?.trim()) {
    const emailHref = `mailto:${settings.email.trim()}`;
    const alreadyPresent = (settings.socialLinks ?? []).some((item) =>
      item.url?.trim().startsWith('mailto:'),
    );
    if (!alreadyPresent) {
      footerLinks.push(
        `<a href="${escapeHtml(emailHref)}" class="text-xs text-ink-muted underline">Email</a>`,
      );
    }
  }

  const footerNavHtml =
    footerLinks.length > 0
      ? `<nav aria-label="Redes sociales y contacto" class="mb-4 flex flex-wrap justify-center gap-4">${footerLinks.join('')}</nav>`
      : '';

  const year = new Date().getUTCFullYear();

  return (
    `<div class="relative isolate min-h-screen text-white">` +
    `<header class="relative pt-20 pb-14 sm:pt-28 sm:pb-20">` +
    `<div class="mx-auto flex max-w-2xl flex-col items-center px-5 text-center sm:px-8">` +
    `${avatarHtml}` +
    `<h1 class="mt-7 text-3xl font-bold tracking-tight text-white sm:text-5xl">${escapeHtml(heroTitle)}</h1>` +
    `<p class="mt-4 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">${escapeHtml(heroSubtitle)}</p>` +
    `</div></header>` +
    `<main class="pb-6">${mainSections.join('')}</main>` +
    `<footer class="pb-14 pt-6 text-center"><div class="mx-auto max-w-5xl px-5 sm:px-8">${footerNavHtml}<p class="text-xs text-ink-muted/80">© ${year} ${SITE_NAME}. All rights reserved.</p></div></footer>` +
    `</div>`
  );
}

export function injectSeoIntoHtml(
  html: string,
  data: PortfolioData,
  options: SeoBuildOptions = {},
): string {
  const headReplacement = `${SEO_HEAD_START_MARKER}\n    ${renderSeoHeadTags(data, options)}\n    ${SEO_HEAD_END_MARKER}`;
  const headPattern = new RegExp(
    `${SEO_HEAD_START_MARKER}[\\s\\S]*?${SEO_HEAD_END_MARKER}`,
    'm',
  );

  let result = headPattern.test(html) ? html.replace(headPattern, headReplacement) : html;

  const prerendered = renderPrerenderHtml(data, { avatarUrl: options.avatarUrl });
  const bootstrapTag = options.includeBootstrapData
    ? `\n    <script id="${PORTFOLIO_DATA_SCRIPT_ID}" type="application/json">${serializeJsonForHtmlScript(data)}</script>`
    : '';

  result = result.replace('<div id="root"></div>', `<div id="root">${prerendered}</div>${bootstrapTag}`);

  return result;
}

export function buildRobotsTxt(siteUrl: string, noIndex = false): string {
  if (noIndex) {
    return 'User-agent: *\nDisallow: /\n';
  }
  const normalized = normalizeSiteUrl(siteUrl);
  return `User-agent: *\nAllow: /\n\nSitemap: ${normalized}/sitemap.xml\n`;
}

export function buildSitemapXml(siteUrl: string, lastModIsoDate: string): string {
  const normalized = normalizeSiteUrl(siteUrl);
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    '  <url>',
    `    <loc>${escapeHtml(normalized)}/</loc>`,
    `    <lastmod>${escapeHtml(lastModIsoDate)}</lastmod>`,
    '    <changefreq>monthly</changefreq>',
    '    <priority>1.0</priority>',
    '  </url>',
    '</urlset>',
    '',
  ].join('\n');
}
