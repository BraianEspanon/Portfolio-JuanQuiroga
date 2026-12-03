import type { Project } from '@/types/portfolio';

export interface CarouselNeighbors {
  currentIndex: number;
  total: number;
  prev: Project | null;
  next: Project | null;
  /** En listas de 2 elementos, evita mostrar el mismo Reel duplicado a ambos costados */
  leftPeek: Project | null;
  rightPeek: Project | null;
}

export function getCarouselNeighbors(
  projects: Project[],
  currentId: string | null,
): CarouselNeighbors {
  const total = projects.length;
  if (!currentId || total === 0) {
    return { currentIndex: -1, total, prev: null, next: null, leftPeek: null, rightPeek: null };
  }

  const currentIndex = projects.findIndex((item) => item._id === currentId);
  if (currentIndex === -1 || total === 1) {
    return { currentIndex, total, prev: null, next: null, leftPeek: null, rightPeek: null };
  }

  const prevIndex = (currentIndex - 1 + total) % total;
  const nextIndex = (currentIndex + 1) % total;
  const prev = projects[prevIndex];
  const next = projects[nextIndex];

  if (total === 2) {
    return {
      currentIndex,
      total,
      prev,
      next,
      leftPeek: null,
      rightPeek: next,
    };
  }

  return {
    currentIndex,
    total,
    prev,
    next,
    leftPeek: prev,
    rightPeek: next,
  };
}
