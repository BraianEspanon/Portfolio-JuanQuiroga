import { describe, expect, it } from 'vitest';
import type { PortfolioData } from '@/types/portfolio';
import {
  buildJsonLd,
  buildRobotsTxt,
  buildSitemapXml,
  DEFAULT_DESCRIPTION,
  DEFAULT_TITLE,
  injectSeoIntoHtml,
  PORTFOLIO_DATA_SCRIPT_ID,
  resolveSeoMetadata,
  SEO_HEAD_END_MARKER,
  SEO_HEAD_START_MARKER,
  serializeJsonForHtmlScript,
} from './seo';

const SAMPLE_DATA: PortfolioData = {
  projects: [
    {
      _id: 'reel-1',
      title: 'Reel VexyHost',
      category: 'reel',
      thumbnail: {
        _type: 'image',
        asset: { _ref: 'image-abc-1080x1920-jpg', _type: 'reference' },
      },
      videoFileUrl: 'https://cdn.sanity.io/files/proj/production/reel.mp4',
    },
    {
      _id: 'film-1',
      title: 'Vox Carnis',
      category: 'shortfilm',
      role: 'Director de Sonido',
      thumbnail: {
        _type: 'image',
        asset: { _ref: 'image-def-1920x1080-jpg', _type: 'reference' },
      },
      externalVideoUrl: 'https://youtu.be/JEyRvGnLKuU',
    },
  ],
  services: [
    {
      _id: 'svc-1',
      title: 'Edición y postproducción',
      description: 'Montaje narrativo, color y sonido.',
    },
  ],
  siteSettings: {
    heroTitle: 'Juan Quiroga – Filmmaker & Editor Audiovisual',
    heroSubtitle: 'Narrativas visuales y diseño sonoro.',
    email: 'hola@juanquiroga.com.ar',
    archiveUrl: 'https://drive.google.com/drive/folders/example',
    socialLinks: [
      { platform: 'instagram', label: 'Instagram', url: 'https://instagram.com/juanquiroga' },
      { platform: 'behance', label: 'Behance', url: 'https://behance.net/juanquiroga' },
      { platform: 'other', label: 'Email', url: 'mailto:hola@juanquiroga.com.ar' },
    ],
    seo: {
      metaDescription: 'Portfolio de Juan Quiroga, filmmaker y editor de video en Argentina.',
    },
  },
};

const EMPTY_DATA: PortfolioData = {
  projects: [],
  services: [],
  siteSettings: null,
};

describe('resolveSeoMetadata', () => {
  it('usa defaults seguros cuando no hay datos de Sanity', () => {
    const meta = resolveSeoMetadata(EMPTY_DATA);
    expect(meta.canonicalUrl).toBe('https://juanquiroga.com.ar/');
    expect(meta.title).toBe(DEFAULT_TITLE);
    expect(meta.description).toBe(DEFAULT_DESCRIPTION);
    expect(meta.robots).toBe('index, follow');
    expect(meta.twitterCard).toBe('summary');
    expect(meta.ogImageUrl).toBeNull();
  });

  it('prioriza datos de Sanity y ogImage dedicada 1200x630', () => {
    const meta = resolveSeoMetadata(SAMPLE_DATA, {
      siteUrl: 'https://juanquiroga.com.ar/',
      ogImageUrl: 'https://cdn.sanity.io/images/proj/production/og-1200x630.webp',
      avatarUrl: 'https://cdn.sanity.io/images/proj/production/avatar.webp',
    });

    expect(meta.canonicalUrl).toBe('https://juanquiroga.com.ar/');
    expect(meta.title).toBe('Juan Quiroga – Filmmaker & Editor Audiovisual');
    expect(meta.description).toBe(
      'Portfolio de Juan Quiroga, filmmaker y editor de video en Argentina.',
    );
    expect(meta.twitterCard).toBe('summary_large_image');
    expect(meta.ogImageWidth).toBe(1200);
    expect(meta.ogImageHeight).toBe(630);
    expect(meta.sameAs).toEqual([
      'https://instagram.com/juanquiroga',
      'https://behance.net/juanquiroga',
    ]);
    expect(meta.knowsAbout).toEqual(['Edición y postproducción']);
  });

  it('marca noindex en entornos de preview', () => {
    const meta = resolveSeoMetadata(EMPTY_DATA, { noIndex: true });
    expect(meta.robots).toBe('noindex, nofollow');
  });
});

describe('buildJsonLd', () => {
  it('genera @graph con WebSite, ProfilePage, Person e ItemList de proyectos', () => {
    const jsonLd = buildJsonLd(SAMPLE_DATA, {
      avatarUrl: 'https://cdn.sanity.io/images/proj/production/avatar.webp',
    });
    const graph = jsonLd['@graph'] as Array<Record<string, unknown>>;

    expect(jsonLd['@context']).toBe('https://schema.org');
    expect(graph.map((node) => node['@type'])).toEqual([
      'WebSite',
      'ProfilePage',
      'Person',
      'ItemList',
    ]);

    const person = graph[2];
    expect(person.email).toBe('mailto:hola@juanquiroga.com.ar');
    expect(person.sameAs).toEqual([
      'https://instagram.com/juanquiroga',
      'https://behance.net/juanquiroga',
    ]);

    const portfolio = graph[3];
    expect(portfolio.numberOfItems).toBe(2);
  });
});

describe('serializeJsonForHtmlScript', () => {
  it('escapa etiquetas de cierre de script y caracteres especiales', () => {
    const serialized = serializeJsonForHtmlScript({ title: '</script><script>alert(1)</script>' });
    expect(serialized).not.toContain('</script>');
    expect(serialized).toContain('\\u003c/script\\u003e');
  });
});

describe('injectSeoIntoHtml', () => {
  it('inyecta meta tags, JSON-LD, HTML prerrenderizado y snapshot JSON en index.html', () => {
    const baseHtml = `<!doctype html><html><head>${SEO_HEAD_START_MARKER}<title>Old</title>${SEO_HEAD_END_MARKER}</head><body><div id="root"></div></body></html>`;
    const result = injectSeoIntoHtml(baseHtml, SAMPLE_DATA, {
      ogImageUrl: 'https://cdn.sanity.io/images/proj/production/og.webp',
      includeBootstrapData: true,
    });

    expect(result).toContain('<link rel="canonical" href="https://juanquiroga.com.ar/" />');
    expect(result).toContain(
      '<meta property="og:image" content="https://cdn.sanity.io/images/proj/production/og.webp" />',
    );
    expect(result).toContain('application/ld+json');
    expect(result).toContain('<h1');
    expect(result).toContain('Reel VexyHost');
    expect(result).toContain('Vox Carnis');
    expect(result).toContain(`id="${PORTFOLIO_DATA_SCRIPT_ID}"`);
  });
});

describe('buildRobotsTxt y buildSitemapXml', () => {
  it('genera robots.txt indexable en producción y Disallow en preview', () => {
    expect(buildRobotsTxt('https://juanquiroga.com.ar/', false)).toBe(
      'User-agent: *\nAllow: /\n\nSitemap: https://juanquiroga.com.ar/sitemap.xml\n',
    );
    expect(buildRobotsTxt('https://juanquiroga.com.ar', true)).toBe('User-agent: *\nDisallow: /\n');
  });

  it('genera sitemap.xml válido con URL canónica y lastmod', () => {
    const xml = buildSitemapXml('https://juanquiroga.com.ar', '2026-12-04');
    expect(xml).toContain('<loc>https://juanquiroga.com.ar/</loc>');
    expect(xml).toContain('<lastmod>2026-12-04</lastmod>');
  });
});
