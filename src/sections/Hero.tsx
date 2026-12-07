import { ChevronDown, Film } from 'lucide-react';
import { motion } from 'motion/react';
import type { SiteSettings } from '@/types/portfolio';
import { Container } from '@/components/layout/Container';
import { getOptimizedImageUrl } from '@/lib/sanityImage';

interface HeroProps {
  settings: SiteSettings | null;
  scrollTargetId?: string;
}

export function Hero({ settings, scrollTargetId = 'reels' }: HeroProps) {
  const avatarUrl = getOptimizedImageUrl(settings?.avatar, 360, 88);
  const heroTitle = settings?.heroTitle || 'Juan Quiroga - Filmmaker & Editor de Video';
  const heroSubtitle =
    settings?.heroSubtitle ||
    'Filmmaker, editor de video y diseñador de sonido con prioridad en narrativas visuales.';

  return (
    <section
      id="inicio"
      aria-labelledby="hero-heading"
      className="relative scroll-mt-24 pt-28 pb-14 sm:pt-36 sm:pb-20"
    >
      <Container className="relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="mx-auto flex max-w-2xl flex-col items-center text-center"
        >
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={settings?.avatar?.alt || 'Juan Quiroga'}
              width={144}
              height={144}
              className="size-32 rounded-full border-2 border-white/15 object-cover shadow-2xl shadow-accent/40 sm:size-36"
            />
          ) : (
            <div className="flex size-32 items-center justify-center rounded-full border border-white/15 bg-white/5 shadow-2xl shadow-accent/40 sm:size-36">
              <Film className="size-11 text-white/75" strokeWidth={1.5} />
            </div>
          )}

          <h1
            id="hero-heading"
            className="mt-7 text-3xl font-bold tracking-tight text-white sm:text-5xl sm:leading-[1.12]"
          >
            {heroTitle}
          </h1>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
            {heroSubtitle}
          </p>

          <motion.a
            href={`#${scrollTargetId}`}
            aria-label="Ver proyectos"
            animate={{ y: [0, 5, 0] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
            className="mt-10 inline-flex size-11 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/70 transition hover:border-white/25 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <ChevronDown className="size-5" />
          </motion.a>
        </motion.div>
      </Container>
    </section>
  );
}
