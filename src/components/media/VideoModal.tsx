import { useEffect } from 'react';
import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { Project } from '@/types/portfolio';
import { MediaPlayer } from './MediaPlayer';

interface VideoModalProps {
  project: Project | null;
  onClose: () => void;
}

export function VideoModal({ project, onClose }: VideoModalProps) {
  // Cierre con Escape y bloqueo de scroll del documento mientras el modal está abierto
  useEffect(() => {
    if (!project) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose]);

  const isReel = project?.category === 'reel';

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="video-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={project.title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 p-3 backdrop-blur-md sm:p-6"
        >
          {/* Botón cerrar siempre accesible con el pulgar en mobile */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar reproductor"
            className="fixed top-4 right-4 z-10 flex size-11 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md transition hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:top-6 sm:right-6"
          >
            <X className="size-5" />
          </button>

          {/* Contenedor del reproductor adaptado a 9:16 (Reels) o 16:9 (Cortometrajes) */}
          <motion.div
            key={project._id}
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            onClick={(event) => event.stopPropagation()}
            className={`flex flex-col items-center ${
              isReel ? 'w-auto max-w-[92vw]' : 'w-full max-w-4xl'
            }`}
          >
            <div
              className={`overflow-hidden rounded-2xl border border-white/15 bg-black shadow-2xl shadow-black/80 ${
                isReel
                  ? 'h-[min(78dvh,760px)] aspect-[9/16] max-w-[92vw]'
                  : 'aspect-video w-full max-h-[78dvh]'
              }`}
            >
              <MediaPlayer project={project} />
            </div>

            <div className="mt-3.5 max-w-xl px-2 text-center">
              <h2 className="font-display text-base font-semibold text-white sm:text-lg">
                {project.title}
              </h2>
              {project.role && (
                <p className="mt-0.5 text-xs text-ink-muted sm:text-sm">{project.role}</p>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
