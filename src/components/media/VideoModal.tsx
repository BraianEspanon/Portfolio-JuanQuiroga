import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { AnimatePresence, m } from 'motion/react';
import type { Project } from '@/types/portfolio';
import { getCarouselNeighbors } from '@/lib/carouselUtils';
import { getProjectThumbnailProps } from '@/lib/sanityImage';
import { MediaPlayer } from './MediaPlayer';

interface VideoModalProps {
  project: Project | null;
  projects: Project[];
  onSelect: (project: Project) => void;
  onClose: () => void;
}

interface CoverflowSideCardProps {
  project: Project;
  side: 'left' | 'right';
  onClick: () => void;
}

function CoverflowSideCard({ project, side, onClick }: CoverflowSideCardProps) {
  const { src: thumbUrl, srcSet, sizes } = getProjectThumbnailProps(project.thumbnail, true);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const isLeft = side === 'left';

  // Si la miniatura ya está en caché, la mostramos de inmediato sin parpadeo ni transición
  useLayoutEffect(() => {
    const img = imgRef.current;
    if (thumbUrl && img && img.complete && img.naturalWidth > 0) {
      setLoadedSrc(thumbUrl);
    }
  }, [thumbUrl]);

  const isLoaded = Boolean(thumbUrl && loadedSrc === thumbUrl);

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Ver ${isLeft ? 'anterior' : 'siguiente'}: ${project.title}`}
      style={{
        transform: isLeft
          ? 'perspective(1100px) rotateY(15deg)'
          : 'perspective(1100px) rotateY(-15deg)',
      }}
      className={`group relative z-10 hidden h-[min(62dvh,590px)] aspect-[9/16] shrink-0 cursor-pointer overflow-hidden rounded-2xl border border-white/10 bg-surface-elevated shadow-2xl shadow-black/75 transition-[transform,translate,border-color] duration-300 hover:z-15 hover:border-white/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:block ${
        isLeft ? '-mr-10 hover:-translate-x-2 xl:-mr-12' : '-ml-10 hover:translate-x-2 xl:-ml-12'
      }`}
    >
      {thumbUrl ? (
        <img
          ref={imgRef}
          key={project._id}
          src={thumbUrl}
          srcSet={srcSet}
          sizes={sizes}
          alt=""
          loading="eager"
          decoding="async"
          onLoad={() => setLoadedSrc(thumbUrl)}
          className={`h-full w-full object-cover transition-[transform,opacity] duration-300 group-hover:scale-105 ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-surface-elevated text-xs text-ink-muted">
          Sin portada
        </div>
      )}

      {/* Atenuación por opacidad en GPU (reemplaza filter: brightness para evitar repaints en Firefox) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-black opacity-55 transition-opacity duration-300 group-hover:opacity-25 group-focus-visible:opacity-10"
      />

      {/* Sombra direccional hacia el centro para dar profundidad real detrás del video activo */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${
          isLeft
            ? 'bg-gradient-to-r from-black/30 via-black/25 to-black/80'
            : 'bg-gradient-to-l from-black/30 via-black/25 to-black/80'
        }`}
      />

      {/* Título discreto visible al pasar el cursor */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent px-3 pt-8 pb-3 text-center opacity-0 transition-opacity duration-200 group-hover:opacity-100">
        <p className="line-clamp-2 font-display text-xs font-medium text-white/95">
          {project.title}
        </p>
      </div>
    </button>
  );
}

export function VideoModal({ project, projects, onSelect, onClose }: VideoModalProps) {
  const [direction, setDirection] = useState<1 | -1>(1);
  const { currentIndex, total, prev, next, leftPeek, rightPeek } = getCarouselNeighbors(
    projects,
    project?._id ?? null,
  );
  const isOpen = Boolean(project);
  const hasNavigation = Boolean(prev && next && total > 1);
  const isReel = project?.category === 'reel';

  const handlePrev = useCallback(() => {
    if (!prev) return;
    setDirection(-1);
    onSelect(prev);
  }, [prev, onSelect]);

  const handleNext = useCallback(() => {
    if (!next) return;
    setDirection(1);
    onSelect(next);
  }, [next, onSelect]);

  const handleJumpTo = useCallback(
    (target: Project, targetIndex: number) => {
      if (targetIndex === currentIndex) return;
      setDirection(targetIndex > currentIndex ? 1 : -1);
      onSelect(target);
    },
    [currentIndex, onSelect],
  );

  // Precarga en segundo plano las portadas vecinas (±1 y ±2) para que el Coverflow aparezca al instante
  useEffect(() => {
    if (!isOpen || !isReel || currentIndex < 0 || total <= 1) return;

    const offsets = total >= 5 ? [-2, -1, 1, 2] : [-1, 1];
    const preloaded: HTMLImageElement[] = [];

    for (const offset of offsets) {
      const idx = (currentIndex + offset + total) % total;
      const neighbor = projects[idx];
      if (!neighbor) continue;

      const { src, srcSet, sizes } = getProjectThumbnailProps(neighbor.thumbnail, true);
      if (!src) continue;

      const img = new Image();
      img.sizes = sizes;
      if (srcSet) img.srcset = srcSet;
      img.src = src;
      preloaded.push(img);
    }

    return () => {
      preloaded.length = 0;
    };
  }, [isOpen, isReel, currentIndex, total, projects]);

  // Bloquea el scroll de fondo únicamente al abrir/cerrar el modal (evita reflows al cambiar de video)
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handlePrev();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, handlePrev, handleNext]);

  return (
    <AnimatePresence>
      {project && (
        <m.div
          key="video-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={project.title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/95 p-3 sm:p-6"
        >
          {/* Botón cerrar */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar reproductor"
            className="fixed top-4 right-4 z-30 flex size-11 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-[#18181b]/90 text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:top-6 sm:right-6"
          >
            <X className="size-5" />
          </button>

          {/* Contenedor principal Coverflow unido */}
          <div
            onClick={(event) => event.stopPropagation()}
            className="flex w-full max-w-6xl flex-col items-center"
          >
            <div className="flex w-full items-center justify-center gap-3 sm:gap-5">
              {/* Flecha izquierda por fuera del deck */}
              {hasNavigation && (
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Video anterior"
                  className="z-30 hidden size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition-[transform,background-color,border-color] hover:scale-105 hover:border-white/35 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:flex"
                >
                  <ChevronLeft className="size-5" />
                </button>
              )}

              {/* Deck unido: tarjeta izquierda + video central en primer plano + tarjeta derecha */}
              <div
                className={`flex items-center justify-center ${
                  isReel ? 'w-auto' : 'w-full max-w-4xl'
                }`}
              >
                {isReel && leftPeek && (
                  <CoverflowSideCard project={leftPeek} side="left" onClick={handlePrev} />
                )}

                <AnimatePresence mode="wait" initial={false}>
                  <m.div
                    key={project._id}
                    initial={{ opacity: 0, x: direction * 22, scale: 0.97 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: direction * -22, scale: 0.97 }}
                    transition={{ duration: 0.16, ease: 'easeOut' }}
                    className={`relative z-20 overflow-hidden rounded-2xl bg-black ring-1 ring-white/20 shadow-2xl shadow-black/80 will-change-[transform,opacity] ${
                      isReel
                        ? 'h-[min(74dvh,720px)] aspect-[9/16] max-w-[92vw]'
                        : 'aspect-video w-full max-h-[74dvh]'
                    }`}
                  >
                    <MediaPlayer project={project} />
                  </m.div>
                </AnimatePresence>

                {isReel && rightPeek && (
                  <CoverflowSideCard project={rightPeek} side="right" onClick={handleNext} />
                )}
              </div>

              {/* Flecha derecha por fuera del deck */}
              {hasNavigation && (
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Video siguiente"
                  className="z-30 hidden size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition-[transform,background-color,border-color] hover:scale-105 hover:border-white/35 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:flex"
                >
                  <ChevronRight className="size-5" />
                </button>
              )}
            </div>

            {/* Pie unificado: título + controles mobile + puntos interactivos */}
            <div className="mt-4 flex w-full max-w-md flex-col items-center gap-3 px-2">
              <div className="flex w-full items-center justify-between gap-3">
                {hasNavigation ? (
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Video anterior"
                    className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition active:scale-95 sm:hidden"
                  >
                    <ChevronLeft className="size-5" />
                  </button>
                ) : (
                  <span className="size-10 shrink-0 sm:hidden" aria-hidden="true" />
                )}

                <div className="min-w-0 flex-1 text-center">
                  <h2 className="truncate font-display text-base font-semibold text-white sm:text-lg">
                    {project.title}
                  </h2>
                  {(project.role || project.reelGroup?.title) && (
                    <p className="mt-0.5 text-xs text-ink-muted sm:text-sm">
                      {project.role || project.reelGroup?.title}
                    </p>
                  )}
                </div>

                {hasNavigation ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Video siguiente"
                    className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition active:scale-95 sm:hidden"
                  >
                    <ChevronRight className="size-5" />
                  </button>
                ) : (
                  <span className="size-10 shrink-0 sm:hidden" aria-hidden="true" />
                )}
              </div>

              {/* Indicadores interactivos de posición (dots) */}
              {hasNavigation && (
                <div
                  role="tablist"
                  aria-label="Seleccionar video"
                  className="flex flex-wrap items-center justify-center gap-1.5"
                >
                  {projects.map((item, index) => {
                    const isActive = index === currentIndex;
                    return (
                      <button
                        key={item._id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-label={`Ir a ${item.title} (${index + 1} de ${total})`}
                        onClick={() => handleJumpTo(item, index)}
                        className={`h-2 cursor-pointer rounded-full transition-all duration-200 ${
                          isActive
                            ? 'w-6 bg-white'
                            : 'w-2 bg-white/30 hover:bg-white/60'
                        }`}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
