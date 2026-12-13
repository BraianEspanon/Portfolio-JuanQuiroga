import { AlertCircle } from 'lucide-react';
import type { Project } from '@/types/portfolio';
import { getOptimizedImageUrl } from '@/lib/sanityImage';
import { resolveProjectMedia } from '@/lib/videoUtils';

interface MediaPlayerProps {
  project: Project;
}

export function MediaPlayer({ project }: MediaPlayerProps) {
  const media = resolveProjectMedia({
    videoFileUrl: project.videoFileUrl,
    externalVideoUrl: project.externalVideoUrl,
    autoplay: true,
  });

  const posterUrl =
    getOptimizedImageUrl(project.thumbnail, project.category === 'reel' ? 720 : 1280, 82) ??
    undefined;

  if (!media) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-black/90 p-6 text-center text-sm text-ink-muted">
        <AlertCircle className="size-6 text-white/60" />
        <p>Este proyecto todavía no tiene un video configurado.</p>
      </div>
    );
  }

  if (media.type === 'native') {
    return (
      <video
        src={media.src}
        poster={posterUrl}
        controls
        controlsList="nodownload"
        autoPlay
        playsInline
        disablePictureInPicture
        preload="metadata"
        className="h-full w-full bg-black object-contain"
      >
        Tu navegador no soporta la reproducción de video HTML5.
      </video>
    );
  }

  return (
    <iframe
      src={media.src}
      title={project.title}
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
      allowFullScreen
      className="h-full w-full border-0 bg-black"
    />
  );
}
