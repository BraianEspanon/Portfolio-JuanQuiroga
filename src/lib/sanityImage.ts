import {
  createImageUrlBuilder,
  type ImageUrlBuilder,
  type SanityImageSource,
} from '@sanity/image-url';
import { sanityConfig } from './sanityClient';

const builder: ImageUrlBuilder | null = sanityConfig
  ? createImageUrlBuilder({
      projectId: sanityConfig.projectId,
      dataset: sanityConfig.dataset,
    })
  : null;

/**
 * Devuelve un builder de Sanity CDN con `auto('format')` (WebP/AVIF según navegador).
 */
export function urlForImage(source: SanityImageSource): ImageUrlBuilder | null {
  if (!builder) return null;
  return builder.image(source).auto('format');
}

/**
 * Helper directo para obtener la URL de una imagen optimizada a un ancho específico.
 */
export function getOptimizedImageUrl(
  source: SanityImageSource | undefined,
  width: number,
  quality = 82,
): string | null {
  if (!source) return null;
  const imageBuilder = urlForImage(source);
  if (!imageBuilder) return null;
  return imageBuilder.width(width).quality(quality).fit('max').url();
}

export interface ResponsiveThumbnailProps {
  src: string | null;
  srcSet?: string;
  sizes: string;
}

/**
 * Genera exactamente los mismos atributos `src`, `srcSet` y `sizes` para tarjetas
 * y vistas previas del modal, maximizando aciertos en caché del navegador.
 */
export function getProjectThumbnailProps(
  source: SanityImageSource | undefined,
  isReel: boolean,
): ResponsiveThumbnailProps {
  const imageWidth = isReel ? 600 : 1280;
  const smallWidth = isReel ? 360 : 720;
  const src = getOptimizedImageUrl(source, imageWidth, 84);
  const srcSmall = getOptimizedImageUrl(source, smallWidth, 80);

  return {
    src,
    srcSet: src && srcSmall ? `${srcSmall} ${smallWidth}w, ${src} ${imageWidth}w` : undefined,
    sizes: isReel ? '(max-width: 640px) 46vw, 240px' : '(max-width: 768px) 94vw, 768px',
  };
}
