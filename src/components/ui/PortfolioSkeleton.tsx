import { Container } from '@/components/layout/Container';

export function PortfolioSkeleton() {
  return (
    <div aria-label="Cargando portfolio" className="animate-pulse">
      {/* Hero skeleton */}
      <div className="pt-20 pb-14 sm:pt-28 sm:pb-20">
        <Container className="flex flex-col items-center">
          <div className="size-32 rounded-full bg-white/10 sm:size-36" />
          <div className="mt-7 h-9 w-72 max-w-full rounded-lg bg-white/10 sm:h-12 sm:w-[460px]" />
          <div className="mt-4 h-5 w-64 max-w-full rounded-md bg-white/5 sm:w-96" />
          <div className="mt-10 size-11 rounded-full bg-white/5" />
        </Container>
      </div>

      {/* Reels skeleton */}
      <Container className="py-8">
        <div className="mx-auto mb-10 h-8 w-64 rounded-lg bg-white/10" />
        <div className="flex flex-wrap justify-center gap-4 sm:gap-6">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="aspect-[9/16] w-[calc(50%-0.5rem)] rounded-2xl bg-white/5 sm:w-[210px] md:w-[235px]"
            />
          ))}
        </div>
      </Container>
    </div>
  );
}
