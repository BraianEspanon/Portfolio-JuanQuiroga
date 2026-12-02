import { motion } from 'motion/react';
import { ChevronDown, Film, MessageCircle } from 'lucide-react';
import { Container } from '@/components/layout/Container';
import { isSanityConfigured } from '@/lib/sanityClient';

export default function App() {
  return (
    <div className="bg-portfolio-backdrop min-h-screen text-white">
      <main className="flex min-h-screen flex-col justify-center py-20">
        <Container className="flex flex-col items-center text-center">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="flex max-w-2xl flex-col items-center gap-6"
          >
            <div className="flex size-28 items-center justify-center rounded-full border border-white/15 bg-white/5 shadow-2xl shadow-accent/30">
              <Film className="size-10 text-white/80" strokeWidth={1.5} />
            </div>

            <div className="space-y-3">
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
                Juan Quiroga
              </h1>
              <p className="font-display text-lg font-medium text-white/85 sm:text-xl">
                Filmmaker &amp; Editor de Video
              </p>
              <p className="mx-auto max-w-lg text-base leading-relaxed text-ink-muted">
                Filmmaker, editor de video y diseñador de sonido con prioridad en narrativas
                visuales.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <a
                href="#proyectos"
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-medium text-[#1a1a1a] transition hover:bg-white/90"
              >
                <MessageCircle className="size-4" />
                Contactame
              </a>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs text-ink-muted">
                <span
                  className={`size-2 rounded-full ${
                    isSanityConfigured ? 'bg-emerald-400' : 'bg-amber-400'
                  }`}
                />
                {isSanityConfigured ? 'Sanity conectado' : 'Fase 1 lista · Pendiente CMS'}
              </span>
            </div>

            <a
              href="#proyectos"
              aria-label="Ir a proyectos"
              className="mt-8 inline-flex size-10 items-center justify-center rounded-full text-white/60 transition hover:text-white"
            >
              <ChevronDown className="size-6" />
            </a>
          </motion.div>
        </Container>
      </main>

      <footer
        id="proyectos"
        className="border-t border-white/10 py-8 text-center text-xs text-ink-muted"
      >
        <Container>© {new Date().getFullYear()} Juan Quiroga. All rights reserved.</Container>
      </footer>
    </div>
  );
}
