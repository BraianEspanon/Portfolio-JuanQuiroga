import { describe, expect, it } from 'vitest';
import {
  buildWhatsAppUrl,
  extractGoogleDriveId,
  extractVimeoId,
  extractYouTubeId,
  resolveProjectMedia,
} from './videoUtils';

describe('extractYouTubeId', () => {
  it('extrae el ID de URLs estándar watch, youtu.be, shorts, mobile y nocookie', () => {
    expect(extractYouTubeId('https://www.youtube.com/watch?v=JEyRvGnLKuU')).toBe('JEyRvGnLKuU');
    expect(extractYouTubeId('https://youtu.be/foMWalPHsc8?si=abc123')).toBe('foMWalPHsc8');
    expect(extractYouTubeId('https://www.youtube.com/shorts/oUGfMWV9WNI')).toBe('oUGfMWV9WNI');
    expect(extractYouTubeId('https://m.youtube.com/watch?v=1CWrKvB1B2Q&t=10s')).toBe('1CWrKvB1B2Q');
    expect(
      extractYouTubeId('https://www.youtube-nocookie.com/embed/JEyRvGnLKuU?rel=0'),
    ).toBe('JEyRvGnLKuU');
  });

  it('devuelve null para URLs inválidas o de otros dominios', () => {
    expect(extractYouTubeId('not-a-url')).toBeNull();
    expect(extractYouTubeId('https://vimeo.com/123456789')).toBeNull();
    expect(extractYouTubeId('https://www.youtube.com/')).toBeNull();
  });
});

describe('extractVimeoId', () => {
  it('extrae el ID de URLs públicas y player de Vimeo', () => {
    expect(extractVimeoId('https://vimeo.com/987654321')).toBe('987654321');
    expect(extractVimeoId('https://player.vimeo.com/video/123456789?h=abcdef')).toBe('123456789');
  });

  it('devuelve null para URLs que no son de Vimeo', () => {
    expect(extractVimeoId('https://youtu.be/foMWalPHsc8')).toBeNull();
    expect(extractVimeoId('invalid')).toBeNull();
  });
});

describe('extractGoogleDriveId', () => {
  it('extrae el ID de enlaces /file/d/... y query ?id=...', () => {
    expect(
      extractGoogleDriveId(
        'https://drive.google.com/file/d/1PP0S54aUohHQmXtPsUTUK3udI0tlGHlL/view?usp=sharing',
      ),
    ).toBe('1PP0S54aUohHQmXtPsUTUK3udI0tlGHlL');
    expect(
      extractGoogleDriveId('https://drive.google.com/open?id=1uw-0fd7GDy_bXUURedvcheO1NpjrUCGq'),
    ).toBe('1uw-0fd7GDy_bXUURedvcheO1NpjrUCGq');
  });

  it('devuelve null para dominios ajenos o suplantados de Google Drive', () => {
    expect(extractGoogleDriveId('https://example.com/file/d/12345/view')).toBeNull();
    expect(extractGoogleDriveId('https://drive.google.com.evil.com/file/d/12345/view')).toBeNull();
    expect(extractGoogleDriveId('https://evil-drive.google.com/file/d/12345/view')).toBeNull();
  });
});

describe('resolveProjectMedia', () => {
  it('prioriza el MP4 nativo (videoFileUrl) sobre externalVideoUrl', () => {
    const result = resolveProjectMedia({
      videoFileUrl: 'https://cdn.sanity.io/files/proj/production/reel.mp4',
      externalVideoUrl: 'https://youtu.be/foMWalPHsc8',
    });

    expect(result).toEqual({
      type: 'native',
      src: 'https://cdn.sanity.io/files/proj/production/reel.mp4',
    });
  });

  it('convierte YouTube en embed youtube-nocookie respetando autoplay', () => {
    const withAutoplay = resolveProjectMedia({
      externalVideoUrl: 'https://www.youtube.com/shorts/oUGfMWV9WNI',
      autoplay: true,
    });
    expect(withAutoplay).toEqual({
      type: 'iframe',
      provider: 'youtube',
      src: 'https://www.youtube-nocookie.com/embed/oUGfMWV9WNI?rel=0&modestbranding=1&playsinline=1&autoplay=1',
    });

    const withoutAutoplay = resolveProjectMedia({
      externalVideoUrl: 'https://youtu.be/oUGfMWV9WNI',
      autoplay: false,
    });
    expect(withoutAutoplay?.src).toContain('autoplay=0');
  });

  it('convierte Vimeo en embed player.vimeo.com con dnt=1', () => {
    const result = resolveProjectMedia({
      externalVideoUrl: 'https://vimeo.com/123456789',
    });

    expect(result).toEqual({
      type: 'iframe',
      provider: 'vimeo',
      src: 'https://player.vimeo.com/video/123456789?autoplay=1&dnt=1&title=0&byline=0&portrait=0',
    });
  });

  it('soporta fallback a Google Drive /preview', () => {
    const result = resolveProjectMedia({
      externalVideoUrl: 'https://drive.google.com/file/d/1PP0S54aUohHQmXtPsUTUK3udI0tlGHlL/view',
    });

    expect(result).toEqual({
      type: 'iframe',
      provider: 'drive',
      src: 'https://drive.google.com/file/d/1PP0S54aUohHQmXtPsUTUK3udI0tlGHlL/preview',
    });
  });

  it('devuelve null si no hay video o el proveedor no es soportado', () => {
    expect(resolveProjectMedia({})).toBeNull();
    expect(resolveProjectMedia({ externalVideoUrl: 'https://example.com/video' })).toBeNull();
  });
});

describe('buildWhatsAppUrl', () => {
  it('limpia símbolos y espacios del número y arma el link wa.me', () => {
    expect(buildWhatsAppUrl('+54 351 685-2234')).toBe('https://wa.me/543516852234');
  });

  it('codifica correctamente un mensaje precargado opcional', () => {
    expect(buildWhatsAppUrl('+54 351 685-2234', 'Hola Juan! Quiero consultar por un reel')).toBe(
      'https://wa.me/543516852234?text=Hola%20Juan!%20Quiero%20consultar%20por%20un%20reel',
    );
  });
});
