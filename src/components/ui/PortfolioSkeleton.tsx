import { Container } from '@/components/layout/Container';

export function PortfolioSkeleton() {
  return (
    <div aria-label="Cargando portfolio" className="animate-pulse">
      {/* Header flotante skeleton */}
      <div className="fixed inset-x-0 top-0 z-40 px-4 pt-3 sm:px-6 sm:pt-4">
        <div className="mx-auto flex h-13 max-w-5xl items-center justify-between rounded-full border border-white/10 bg-[#14161e]/60 px-3 backdrop-blur-md sm:h-14 sm:px-4">
          <div className="flex items-center gap-2.5">
            <div className="size-8 rounded-full bg-white/10" />
            <div className="h-4 w-24 rounded-md bg-white/10" />
          </div>
          <div className="hidden items-center gap-3 md:flex">
            <div className="h-4 w-14 rounded-full bg-white/10" />
            <div className="h-4 w-24 rounded-full bg-white/10" />
            <div className="h-4 w-16 rounded-full bg-white/10" />
          </div>
          <div className="h-8 w-24 rounded-full bg-white/10" />
        </div>
      </div>

      {/* Hero skeleton */}
      <div className="pt-28 pb-14 sm:pt-36 sm:pb-20">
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
