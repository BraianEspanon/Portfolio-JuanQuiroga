import { memo } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Container } from '@/components/layout/Container';
import { PillButton } from '@/components/ui/PillButton';

interface ArchiveCTAProps {
  archiveUrl?: string;
}

export const ArchiveCTA = memo(function ArchiveCTA({ archiveUrl }: ArchiveCTAProps) {
  if (!archiveUrl) return null;

  return (
    <section aria-labelledby="archive-heading" className="py-4 text-center">
      <Container>
        <div className="mx-auto max-w-xl space-y-6">
          <h2
            id="archive-heading"
            className="text-2xl font-bold tracking-tight text-white sm:text-3xl"
          >
            ¿Querés ver el resto de mis proyectos?
          </h2>

          <div>
            <PillButton href={archiveUrl} target="_blank" rel="noreferrer">
              Ver archivo completo
              <ArrowUpRight className="size-4" />
            </PillButton>
          </div>
        </div>
      </Container>
    </section>
  );
});
