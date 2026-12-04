export type ResolvedMedia =
  | { type: 'native'; src: string }
  | { type: 'iframe'; src: string; provider: 'youtube' | 'vimeo' | 'drive' };

/**
 * Extrae el ID de video de URLs estándar de YouTube (watch, youtu.be, shorts, embed).
 */
export function extractYouTubeId(url: string): string | null {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, '');

    if (host === 'youtu.be') {
      return parsed.pathname.slice(1).split('/')[0] || null;
    }

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      const vParam = parsed.searchParams.get('v');
      if (vParam) return vParam;

      const segments = parsed.pathname.split('/').filter(Boolean);
      if (segments[0] === 'shorts' || segments[0] === 'embed' || segments[0] === 'live') {
        return segments[1] ?? null;
      }
    }
  } catch {
    return null;
  }

  return null;
}

/**
 * Extrae el ID numérico de URLs de Vimeo (vimeo.com/123456 o player.vimeo.com/video/123456).
 */
export function extractVimeoId(url: string): string | null {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, '');

    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const match = parsed.pathname.match(/\/(?:video\/)?(\d+)/);
      return match?.[1] ?? null;
    }
  } catch {
    return null;
  }

  return null;
}

/**
 * Fallback defensivo para enlaces de Google Drive (/file/d/<ID>/view -> /preview).
 */
export function extractGoogleDriveId(url: string): string | null {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, '');
    if (host !== 'drive.google.com') return null;

    const match = parsed.pathname.match(/\/file\/d\/([^/]+)/);
    return match?.[1] ?? parsed.searchParams.get('id');
  } catch {
    return null;
  }
}

/**
 * Resuelve la mejor estrategia de reproducción para un proyecto:
 * 1. Prioriza MP4 nativo (videoFileUrl) para reproducción limpia en mobile.
 * 2. Si no existe, convierte URLs de YouTube/Vimeo a embeds limpios bajo demanda.
 */
export function resolveProjectMedia(options: {
  videoFileUrl?: string;
  externalVideoUrl?: string;
  autoplay?: boolean;
}): ResolvedMedia | null {
  const { videoFileUrl, externalVideoUrl, autoplay = true } = options;

  if (videoFileUrl) {
    return { type: 'native', src: videoFileUrl };
  }

  if (!externalVideoUrl) {
    return null;
  }

  const youtubeId = extractYouTubeId(externalVideoUrl);
  if (youtubeId) {
    const params = new URLSearchParams({
      rel: '0',
      modestbranding: '1',
      playsinline: '1',
      autoplay: autoplay ? '1' : '0',
    });
    return {
      type: 'iframe',
      provider: 'youtube',
      src: `https://www.youtube-nocookie.com/embed/${youtubeId}?${params.toString()}`,
    };
  }

  const vimeoId = extractVimeoId(externalVideoUrl);
  if (vimeoId) {
    const params = new URLSearchParams({
      autoplay: autoplay ? '1' : '0',
      dnt: '1',
      title: '0',
      byline: '0',
      portrait: '0',
    });
    return {
      type: 'iframe',
      provider: 'vimeo',
      src: `https://player.vimeo.com/video/${vimeoId}?${params.toString()}`,
    };
  }

  const driveId = extractGoogleDriveId(externalVideoUrl);
  if (driveId) {
    return {
      type: 'iframe',
      provider: 'drive',
      src: `https://drive.google.com/file/d/${driveId}/preview`,
    };
  }

  return null;
}

/**
 * Normaliza un número de teléfono para enlaces wa.me.
 */
export function buildWhatsAppUrl(phoneNumber: string, message?: string): string {
  const digits = phoneNumber.replace(/\D/g, '');
  const base = `https://wa.me/${digits}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}
