import { memo } from 'react';
import type { Project } from '@/types/portfolio';
import { Container } from '@/components/layout/Container';
import { ProjectCard } from '@/components/media/ProjectCard';

interface ShortFilmsProps {
  shortFilms: Project[];
  onSelectProject: (project: Project) => void;
}

export const ShortFilms = memo(function ShortFilms({
  shortFilms,
  onSelectProject,
}: ShortFilmsProps) {
  if (shortFilms.length === 0) return null;

  return (
    <section id="cortometrajes" aria-labelledby="shortfilms-heading" className="scroll-mt-12 py-4">
      <Container>
        <div className="mb-10 text-center">
          <h2
            id="shortfilms-heading"
            className="text-2xl font-bold tracking-tight text-white sm:text-3xl"
          >
            Participación en cortometrajes
          </h2>
        </div>

        <div className="mx-auto flex max-w-3xl flex-col gap-10 sm:gap-12">
          {shortFilms.map((project, index) => (
            <ProjectCard
              key={project._id}
              project={project}
              onSelect={onSelectProject}
              index={index}
            />
          ))}
        </div>
      </Container>
    </section>
  );
});
