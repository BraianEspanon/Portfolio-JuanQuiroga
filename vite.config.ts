import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import { createClient } from '@sanity/client';
import { createImageUrlBuilder } from '@sanity/image-url';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, loadEnv, type Plugin, type ResolvedConfig } from 'vite';
import { PORTFOLIO_DATA_QUERY } from './src/lib/portfolioQuery.ts';
import {
  buildRobotsTxt,
  buildSitemapXml,
  DEFAULT_SITE_URL,
  injectSeoIntoHtml,
  normalizeSiteUrl,
} from './src/lib/seo.ts';
import type { PortfolioData } from './src/types/portfolio.ts';

const EMPTY_DATA: PortfolioData = {
  projects: [],
  services: [],
  siteSettings: null,
};

interface BuildSeoContext {
  data: PortfolioData;
  hasFetchedFromSanity: boolean;
  ogImageUrl: string | null;
  avatarUrl: string | null;
  siteUrl: string;
  noIndex: boolean;
}

async function loadSanitySeoContext(env: Record<string, string>): Promise<BuildSeoContext> {
  const siteUrl = normalizeSiteUrl(env.VITE_SITE_URL || DEFAULT_SITE_URL);
  const deployBranch = env.CF_PAGES_BRANCH?.trim() || env.WORKERS_CI_BRANCH?.trim();
  const isPreviewBranch = Boolean(deployBranch && deployBranch !== 'main');
  const noIndex = env.VITE_NOINDEX === 'true' || isPreviewBranch;

  const projectId = env.VITE_SANITY_PROJECT_ID?.trim();
  const dataset = env.VITE_SANITY_DATASET?.trim() || 'production';

  if (!projectId) {
    return {
      data: EMPTY_DATA,
      hasFetchedFromSanity: false,
      ogImageUrl: null,
      avatarUrl: null,
      siteUrl,
      noIndex,
    };
  }

  try {
    const client = createClient({
      projectId,
      dataset,
      apiVersion: '2026-01-01',
      useCdn: true,
    });

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    let result: Partial<PortfolioData> | null = null;
    try {
      result = await client.fetch<Partial<PortfolioData> | null>(
        PORTFOLIO_DATA_QUERY,
        {},
        { signal: controller.signal },
      );
    } finally {
      clearTimeout(timeoutId);
    }

    const data: PortfolioData = {
      projects: result?.projects ?? [],
      services: result?.services ?? [],
      siteSettings: result?.siteSettings ?? null,
    };

    const builder = createImageUrlBuilder(client);
    const ogImageSource = data.siteSettings?.seo?.ogImage;
    const avatarSource = data.siteSettings?.avatar;

    const ogImageUrl = ogImageSource
      ? builder
          .image(ogImageSource)
          .width(1200)
          .height(630)
          .fit('crop')
          .auto('format')
          .quality(85)
          .url()
      : null;

    const avatarUrl = avatarSource
      ? builder.image(avatarSource).width(360).fit('max').auto('format').quality(88).url()
      : null;

    return {
      data,
      hasFetchedFromSanity: true,
      ogImageUrl,
      avatarUrl,
      siteUrl,
      noIndex,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.warn(`[seo-prerender] No se pudo consultar Sanity en build (${message}). Usando fallback estático.`);
    return {
      data: EMPTY_DATA,
      hasFetchedFromSanity: false,
      ogImageUrl: null,
      avatarUrl: null,
      siteUrl,
      noIndex,
    };
  }
}

function seoPrerenderPlugin(mode: string): Plugin {
  let resolvedConfig: ResolvedConfig | null = null;
  let seoContextPromise: Promise<BuildSeoContext> | null = null;

  const getContext = (): Promise<BuildSeoContext> => {
    if (!seoContextPromise) {
      const rootDir = resolvedConfig?.root ?? process.cwd();
      const loaded = loadEnv(mode, rootDir, '');
      const mergedEnv: Record<string, string> = { ...loaded };
      for (const [key, value] of Object.entries(process.env)) {
        if (typeof value === 'string') {
          mergedEnv[key] = value;
        }
      }
      seoContextPromise = loadSanitySeoContext(mergedEnv);
    }
    return seoContextPromise;
  };

  return {
    name: 'portfolio-seo-prerender',
    apply: 'build',
    configResolved(config) {
      resolvedConfig = config;
    },
    async transformIndexHtml(html) {
      const ctx = await getContext();
      return injectSeoIntoHtml(html, ctx.data, {
        siteUrl: ctx.siteUrl,
        ogImageUrl: ctx.ogImageUrl,
        avatarUrl: ctx.avatarUrl,
        noIndex: ctx.noIndex,
        includeBootstrapData: ctx.hasFetchedFromSanity,
      });
    },
    async writeBundle(options) {
      const ctx = await getContext();
      const outDir = options.dir ?? resolvedConfig?.build.outDir ?? 'dist';
      const todayIso = new Date().toISOString().slice(0, 10);

      await mkdir(outDir, { recursive: true });
      await writeFile(join(outDir, 'robots.txt'), buildRobotsTxt(ctx.siteUrl, ctx.noIndex), 'utf8');
      await writeFile(join(outDir, 'sitemap.xml'), buildSitemapXml(ctx.siteUrl, todayIso), 'utf8');
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), seoPrerenderPlugin(mode)],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
}));
