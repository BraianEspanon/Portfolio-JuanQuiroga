import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Project } from '@/types/portfolio';
import { ProjectCard } from './ProjectCard';

interface ReelRowCarouselProps {
  reels: Project[];
  onSelectProject: (project: Project) => void;
  hasSectionHeading?: boolean;
}

const LOOP_COPIES = [0, 1, 2] as const;

export function ReelRowCarousel({
  reels,
  onSelectProject,
  hasSectionHeading = false,
}: ReelRowCarouselProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const measureSetRef = useRef<HTMLDivElement | null>(null);
  const middleSetRef = useRef<HTMLDivElement | null>(null);
  const setStrideRef = useRef<number>(0);
  const cardStrideRef = useRef<number>(274);
  const scrollerWidthRef = useRef<number>(0);
  const settleTimerRef = useRef<number | null>(null);

  const [isLooping, setIsLooping] = useState(false);

  const measureLayout = useCallback(() => {
    const scroller = scrollerRef.current;
    const setEl = measureSetRef.current;
    const trackEl = trackRef.current;
    if (!scroller || !setEl || !trackEl) return;

    const computedGap = parseFloat(window.getComputedStyle(trackEl).columnGap || '0') || 0;
    const singleWidth = setEl.offsetWidth;
    const scrollerWidth = scroller.clientWidth;
    setStrideRef.current = singleWidth + computedGap;
    scrollerWidthRef.current = scrollerWidth;

    const firstCard = setEl.firstElementChild as HTMLElement | null;
    if (firstCard) {
      cardStrideRef.current = firstCard.offsetWidth + computedGap;
    }

    const shouldLoop = reels.length > 1 && singleWidth > scrollerWidth + 4;
    setIsLooping((prev) => (prev === shouldLoop ? prev : shouldLoop));
  }, [reels.length]);

  useEffect(() => {
    const scroller = scrollerRef.current;
    const setEl = measureSetRef.current;
    if (!scroller || !setEl) return;

    measureLayout();

    const resizeObserver = new ResizeObserver(() => measureLayout());
    resizeObserver.observe(scroller);
    resizeObserver.observe(setEl);

    return () => {
      resizeObserver.disconnect();
    };
  }, [measureLayout]);

  // Centra una tarjeta de la copia del medio exactamente bajo el eje central del contenedor
  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    const middleSet = middleSetRef.current;
    if (!scroller || !middleSet || !isLooping) return;

    measureLayout();

    // En desktop (3 visibles) centramos el 2.º reel para leer [1 | 2 | 3] alineados con filas de 3;
    // en mobile (1 principal) centramos el 1.º reel.
    const initialIndex = window.innerWidth >= 640 && reels.length >= 3 ? 1 : 0;
    const targetCard = middleSet.children[initialIndex] as HTMLElement | undefined;
    if (!targetCard) return;

    const cardCenter = middleSet.offsetLeft + targetCard.offsetLeft + targetCard.offsetWidth / 2;
    scroller.scrollLeft = Math.round(cardCenter - scroller.clientWidth / 2);
  }, [isLooping, reels.length, measureLayout]);

  // Recentrando silenciosamente en la copia del medio sin romper el snap central
  const recenterIfNeeded = useCallback(() => {
    const scroller = scrollerRef.current;
    const stride = setStrideRef.current;
    if (!scroller || !isLooping || stride <= 0) return;

    if (scroller.scrollLeft < stride * 0.5) {
      scroller.scrollLeft += stride;
    } else if (scroller.scrollLeft >= stride * 1.5) {
      scroller.scrollLeft -= stride;
    }
  }, [isLooping]);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || !isLooping) return;

    const handleScroll = () => {
      const stride = setStrideRef.current;
      if (stride <= 0) return;

      if (scroller.scrollLeft <= 2) {
        scroller.scrollLeft += stride;
      } else if (scroller.scrollLeft >= stride * 2 + (stride - scrollerWidthRef.current) - 2) {
        scroller.scrollLeft -= stride;
      }

      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
      }
      settleTimerRef.current = window.setTimeout(() => {
        recenterIfNeeded();
      }, 160);
    };

    scroller.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      scroller.removeEventListener('scroll', handleScroll);
      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
      }
    };
  }, [isLooping, recenterIfNeeded]);

  const scrollByCard = (direction: -1 | 1) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    recenterIfNeeded();
    scroller.scrollBy({ left: direction * cardStrideRef.current, behavior: 'smooth' });
  };

  const copies = isLooping ? LOOP_COPIES : ([0] as const);

  return (
    <div className="relative">
      {isLooping && (
        <button
          type="button"
          onClick={() => scrollByCard(-1)}
          aria-label="Desplazar reels a la izquierda"
          className="absolute top-[42%] left-1 z-20 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/80 text-white shadow-xl transition hover:scale-105 hover:border-white/40 hover:bg-black/95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:-left-3 sm:size-11"
        >
          <ChevronLeft className="size-5" />
        </button>
      )}

      {/* Desvanecimiento simétrico en los bordes + snap-center para alinear siempre al eje central */}
      <div className={isLooping ? 'carousel-edge-fade' : undefined}>
        <div
          ref={scrollerRef}
          className={`no-scrollbar overflow-x-auto py-1 ${
            isLooping ? 'snap-x snap-mandatory' : ''
          }`}
        >
          <div
            ref={trackRef}
            className={`flex w-max gap-4 sm:gap-6 ${isLooping ? '' : 'mx-auto px-1'}`}
          >
            {copies.map((copyIndex) => (
              <div
                key={copyIndex}
                ref={
                  copyIndex === 0
                    ? measureSetRef
                    : copyIndex === 1
                      ? middleSetRef
                      : undefined
                }
                aria-hidden={copyIndex !== (isLooping ? 1 : 0) ? true : undefined}
                className="flex shrink-0 gap-4 sm:gap-6"
              >
                {reels.map((project, index) => (
                  <div
                    key={`${copyIndex}-${project._id}`}
                    className={`w-[62vw] max-w-[230px] shrink-0 sm:w-[235px] md:w-[250px] ${
                      isLooping ? 'snap-center' : ''
                    }`}
                  >
                    <ProjectCard
                      project={project}
                      onSelect={onSelectProject}
                      index={index}
                      animateEntrance={!isLooping}
                      titleAs={hasSectionHeading ? 'h4' : 'h3'}
                      isDecorativeClone={copyIndex !== (isLooping ? 1 : 0)}
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {isLooping && (
        <button
          type="button"
          onClick={() => scrollByCard(1)}
          aria-label="Desplazar reels a la derecha"
          className="absolute top-[42%] right-1 z-20 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/80 text-white shadow-xl transition hover:scale-105 hover:border-white/40 hover:bg-black/95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:-right-3 sm:size-11"
        >
          <ChevronRight className="size-5" />
        </button>
      )}
    </div>
  );
}
