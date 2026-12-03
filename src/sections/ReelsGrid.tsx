import { useMemo } from 'react';
import type { Project } from '@/types/portfolio';
import { Container } from '@/components/layout/Container';
import { ProjectCard } from '@/components/media/ProjectCard';
import { groupReels } from '@/lib/reelGrouping';

interface ReelsGridProps {
  reels: Project[];
  onSelectProject: (project: Project) => void;
}

export function ReelsGrid({ reels, onSelectProject }: ReelsGridProps) {
  const sections = useMemo(() => groupReels(reels), [reels]);

  if (sections.length === 0) return null;

  return (
    <section id="reels" aria-labelledby="reels-heading" className="scroll-mt-10 py-4">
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

              {/* Flex centrado para evitar huecos asimétricos cuando la cantidad no es múltiplo de 3 */}
              <div className="flex flex-wrap justify-center gap-4 sm:gap-6">
                {section.reels.map((project, index) => (
                  <div
                    key={project._id}
                    className="w-[calc(50%-0.5rem)] sm:w-[210px] md:w-[235px]"
                  >
                    <ProjectCard project={project} onSelect={onSelectProject} index={index} />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
