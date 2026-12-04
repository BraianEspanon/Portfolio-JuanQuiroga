import { Play } from 'lucide-react';
import { motion } from 'motion/react';
import type { Project } from '@/types/portfolio';
import { getOptimizedImageUrl } from '@/lib/sanityImage';

interface ProjectCardProps {
  project: Project;
  onSelect: (project: Project) => void;
  index?: number;
  animateEntrance?: boolean;
  titleAs?: 'h3' | 'h4' | 'p';
  isDecorativeClone?: boolean;
}

export function ProjectCard({
  project,
  onSelect,
  index = 0,
  animateEntrance = true,
  titleAs = 'h3',
  isDecorativeClone = false,
}: ProjectCardProps) {
  const isReel = project.category === 'reel';
  const TitleTag = isDecorativeClone ? 'p' : titleAs;
  const imageWidth = isReel ? 600 : 1280;
  const imageSrc = getOptimizedImageUrl(project.thumbnail, imageWidth, 84);
  const imageSrcSmall = getOptimizedImageUrl(project.thumbnail, isReel ? 360 : 720, 80);
  const srcSet =
    imageSrc && imageSrcSmall
      ? `${imageSrcSmall} ${isReel ? '360w' : '720w'}, ${imageSrc} ${imageWidth}w`
      : undefined;

  const content = (
    <>
      <button
        type="button"
        onClick={() => onSelect(project)}
        tabIndex={isDecorativeClone ? -1 : undefined}
        aria-label={`Reproducir ${project.title}`}
        className={`relative w-full cursor-pointer overflow-hidden rounded-2xl border border-white/10 bg-surface-elevated text-left shadow-xl shadow-black/35 transition duration-300 hover:border-white/25 hover:shadow-accent/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
          isReel ? 'aspect-[9/16]' : 'aspect-video'
        }`}
      >
        {imageSrc ? (
          <img
            src={imageSrc}
            srcSet={srcSet}
            sizes={isReel ? '(max-width: 640px) 46vw, 240px' : '(max-width: 768px) 94vw, 768px'}
            alt={project.thumbnail.alt || project.title}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition duration-500 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-accent/35 to-surface-elevated text-xs text-ink-muted">
            Sin portada
          </div>
        )}

        {/* Gradiente sutil para asegurar contraste del botón Play */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-black/10 opacity-75 transition duration-300 group-hover:opacity-90"
        />

        {/* Botón Play central */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <span
            className={`flex items-center justify-center rounded-full border border-white/30 bg-black/45 text-white shadow-2xl backdrop-blur-md transition duration-300 group-hover:scale-110 group-hover:border-white group-hover:bg-white group-hover:text-[#1a1a1a] ${
              isReel ? 'size-12 sm:size-14' : 'size-14 sm:size-16'
            }`}
          >
            <Play className={`${isReel ? 'size-5' : 'size-6'} translate-x-0.5 fill-current`} />
          </span>
        </span>
      </button>

      {/* Pie de tarjeta */}
      <div className={`mt-3 text-center ${isReel ? 'px-1' : 'space-y-1 px-2'}`}>
        {project.role && (
          <p className="text-xs font-medium tracking-wide text-ink-muted uppercase">
            {project.role}
          </p>
        )}
        <TitleTag
          className={`font-display font-semibold text-white/95 transition group-hover:text-white ${
            isReel ? 'text-sm leading-snug sm:text-[15px]' : 'text-lg sm:text-xl'
          }`}
        >
          {project.title}
        </TitleTag>
      </div>
    </>
  );

  if (!animateEntrance) {
    if (isDecorativeClone) {
      return <div className="group flex flex-col">{content}</div>;
    }
    return <article className="group flex flex-col">{content}</article>;
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.06, 0.24), ease: 'easeOut' }}
      className="group flex flex-col"
    >
      {content}
    </motion.article>
  );
}
