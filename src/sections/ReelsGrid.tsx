import { memo, useMemo } from 'react';
import type { Project } from '@/types/portfolio';
import { Container } from '@/components/layout/Container';
import { ReelRowCarousel } from '@/components/media/ReelRowCarousel';
import { groupReels } from '@/lib/reelGrouping';

interface ReelsGridProps {
  reels: Project[];
  onSelectProject: (project: Project) => void;
}

export const ReelsGrid = memo(function ReelsGrid({ reels, onSelectProject }: ReelsGridProps) {
  const sections = useMemo(() => groupReels(reels), [reels]);

  if (sections.length === 0) return null;

  return (
    <section id="reels" aria-labelledby="reels-heading" className="scroll-mt-12 py-4">
      <Container>
        <div className="mb-10 text-center">
          <h2
            id="reels-heading"
            className="text-2xl font-bold tracking-tight text-white sm:text-3xl"
          >
            Trabajos para Redes – Reels
          </h2>
        </div>

        <div className="space-y-12 sm:space-y-14">
          {sections.map((section) => (
            <div key={section.id}>
              {section.title && (
                <div className="mb-6 flex items-center justify-center gap-4">
                  <span aria-hidden="true" className="h-px w-8 bg-white/15 sm:w-12" />
                  <h3 className="font-display text-xs font-semibold tracking-[0.2em] text-ink-muted uppercase sm:text-sm">
                    {section.title}
                  </h3>
                  <span aria-hidden="true" className="h-px w-8 bg-white/15 sm:w-12" />
                </div>
              )}

              <ReelRowCarousel
                reels={section.reels}
                onSelectProject={onSelectProject}
                hasSectionHeading={Boolean(section.title)}
              />
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
});
