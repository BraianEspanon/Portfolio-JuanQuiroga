import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import type { Project } from '@/types/portfolio';
import { AnimatedBackdrop } from '@/components/layout/AnimatedBackdrop';
import { Container } from '@/components/layout/Container';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { PortfolioSkeleton } from '@/components/ui/PortfolioSkeleton';
import { SectionDivider } from '@/components/ui/SectionDivider';
import { usePortfolioData } from '@/hooks/usePortfolioData';
import { groupReels } from '@/lib/reelGrouping';
import { getOptimizedImageUrl, urlForImage } from '@/lib/sanityImage';
import { resolveSeoMetadata } from '@/lib/seo';
import { ArchiveCTA } from '@/sections/ArchiveCTA';
import { Hero } from '@/sections/Hero';
import { ReelsGrid } from '@/sections/ReelsGrid';
import { Services } from '@/sections/Services';
import { ShortFilms } from '@/sections/ShortFilms';

const VideoModal = lazy(() =>
  import('@/components/media/VideoModal').then((module) => ({ default: module.VideoModal })),
);

export default function App() {
  const { data, loading, error, isConfigured } = usePortfolioData();
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [hasLoadedModal, setHasLoadedModal] = useState(false);

  const handleSelectProject = useCallback((project: Project) => {
    setHasLoadedModal(true);
    setSelectedProject(project);
  }, []);

  const handleCloseModal = useCallback(() => {
    setSelectedProject(null);
  }, []);

  const { reels, shortFilms } = useMemo(() => {
    const groupedReels: Project[] = [];
    const groupedShortFilms: Project[] = [];

    for (const project of data.projects) {
      if (project.category === 'shortfilm') {
        groupedShortFilms.push(project);
      } else {
        groupedReels.push(project);
      }
    }

    return { reels: groupedReels, shortFilms: groupedShortFilms };
  }, [data.projects]);

  const orderedReels = useMemo(
    () => groupReels(reels).flatMap((section) => section.reels),
    [reels],
  );

  const modalProjects = useMemo(() => {
    if (!selectedProject) return [];
    return selectedProject.category === 'shortfilm' ? shortFilms : orderedReels;
  }, [selectedProject, shortFilms, orderedReels]);

  const settings = data.siteSettings;
  const hasReels = reels.length > 0;
  const hasShortFilms = shortFilms.length > 0;
  const hasServices = data.services.length > 0 || Boolean(settings?.whatsappNumber);
  const hasArchive = Boolean(settings?.archiveUrl);
  const hasAnyContent = hasReels || hasShortFilms || hasServices || hasArchive;

  const scrollTargetId = hasReels
    ? 'reels'
    : hasShortFilms
      ? 'cortometrajes'
      : hasServices
        ? 'servicios'
        : 'footer';

  // Sincroniza título, meta description y OpenGraph con lo publicado en Sanity
  useEffect(() => {
    if (!settings) return;

    const ogImageUrl = settings.seo?.ogImage
      ? (urlForImage(settings.seo.ogImage)?.width(1200).height(630).fit('crop').quality(85).url() ??
        null)
      : null;
    const avatarUrl = getOptimizedImageUrl(settings.avatar, 360, 88);
    const seo = resolveSeoMetadata(data, { ogImageUrl, avatarUrl });

    document.title = seo.title;

    const upsertMeta = (attribute: 'name' | 'property', key: string, content: string) => {
      let tag = document.querySelector(`meta[${attribute}="${key}"]`);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attribute, key);
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', content);
    };

    upsertMeta('name', 'description', seo.description);
    upsertMeta('property', 'og:title', seo.title);
    upsertMeta('property', 'og:description', seo.description);
    upsertMeta('name', 'twitter:title', seo.title);
    upsertMeta('name', 'twitter:description', seo.description);

    if (seo.ogImageUrl) {
      upsertMeta('property', 'og:image', seo.ogImageUrl);
      upsertMeta('name', 'twitter:image', seo.ogImageUrl);
      upsertMeta('name', 'twitter:card', seo.twitterCard);
    }
  }, [data, settings]);

  return (
    <div className="relative isolate min-h-screen text-white">
      <AnimatedBackdrop paused={Boolean(selectedProject)} />
      {loading ? (
        <PortfolioSkeleton />
      ) : (
        <>
          <Header
            settings={settings}
            hasReels={hasReels}
            hasShortFilms={hasShortFilms}
            hasServices={hasServices}
          />

          <Hero settings={settings} scrollTargetId={scrollTargetId} />

          <main className="pb-6">
            {error && (
              <Container className="mb-10">
                <div
                  role="alert"
                  className="mx-auto flex max-w-xl flex-col items-center gap-3 rounded-2xl border border-amber-400/25 bg-amber-400/10 px-5 py-4 text-center text-sm text-amber-100 sm:flex-row sm:justify-between sm:text-left"
                >
                  <div className="flex items-center gap-2.5">
                    <AlertTriangle className="size-4 shrink-0 text-amber-300" />
                    <span>No se pudo cargar el contenido desde Sanity.</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-amber-300/30 bg-amber-300/15 px-3.5 py-1.5 text-xs font-medium text-amber-100 transition hover:bg-amber-300/25"
                  >
                    <RefreshCw className="size-3.5" />
                    Reintentar
                  </button>
                </div>
              </Container>
            )}

            {!error && !hasAnyContent && (
              <Container className="py-10">
                <div className="mx-auto max-w-lg rounded-2xl border border-white/10 bg-white/[0.03] px-6 py-8 text-center">
                  <p className="font-display text-base font-semibold text-white">
                    {isConfigured
                      ? 'Todavía no hay contenido publicado en este entorno.'
                      : 'Sanity CMS aún no está configurado en las variables de entorno.'}
                  </p>
                  <p className="mt-2 text-sm text-ink-muted">
                    {isConfigured
                      ? 'Publicá proyectos, servicios y la configuración global desde Sanity Studio para verlos aquí.'
                      : 'Configurá VITE_SANITY_PROJECT_ID y VITE_SANITY_DATASET para conectar el contenido.'}
                  </p>
                </div>
              </Container>
            )}

            {hasReels && <ReelsGrid reels={reels} onSelectProject={handleSelectProject} />}

            {hasReels && (hasShortFilms || hasServices || hasArchive) && <SectionDivider />}

            {hasShortFilms && (
              <ShortFilms shortFilms={shortFilms} onSelectProject={handleSelectProject} />
            )}

            {hasShortFilms && (hasServices || hasArchive) && <SectionDivider />}

            {hasServices && (
              <Services services={data.services} whatsappNumber={settings?.whatsappNumber} />
            )}

            {hasServices && hasArchive && <SectionDivider />}

            {hasArchive && <ArchiveCTA archiveUrl={settings?.archiveUrl} />}
          </main>

          <div id="footer">
            {hasAnyContent && <SectionDivider />}
            <Footer settings={settings} />
          </div>
        </>
      )}

      {hasLoadedModal && (
        <Suspense fallback={null}>
          <VideoModal
            project={selectedProject}
            projects={modalProjects}
            onSelect={handleSelectProject}
            onClose={handleCloseModal}
          />
        </Suspense>
      )}
    </div>
  );
}
