import {
  createImageUrlBuilder,
  type ImageUrlBuilder,
  type SanityImageSource,
} from '@sanity/image-url';
import { sanityClient } from './sanityClient';

const builder: ImageUrlBuilder | null = sanityClient
  ? createImageUrlBuilder(sanityClient)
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
