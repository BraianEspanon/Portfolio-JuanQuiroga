import { describe, expect, it } from 'vitest';
import type { SiteSettings } from '@/types/portfolio';
import {
  buildContactLinks,
  buildSectionLinks,
  computeHeaderScrollFade,
  extractBrandName,
  extractEmailAddress,
  resolveHeaderContacts,
} from './navigation';

describe('buildSectionLinks', () => {
  it('incluye únicamente las secciones con contenido disponible en el orden esperado', () => {
    expect(
      buildSectionLinks({ hasReels: true, hasShortFilms: true, hasServices: true }),
    ).toEqual([
      { id: 'reels', label: 'Reels' },
      { id: 'cortometrajes', label: 'Cortometrajes' },
      { id: 'servicios', label: 'Servicios' },
    ]);

    expect(
      buildSectionLinks({ hasReels: false, hasShortFilms: true, hasServices: false }),
    ).toEqual([{ id: 'cortometrajes', label: 'Cortometrajes' }]);

    expect(
      buildSectionLinks({ hasReels: false, hasShortFilms: false, hasServices: false }),
    ).toEqual([]);
  });
});

describe('extractBrandName', () => {
  it('extrae el nombre corto antes del separador del heroTitle', () => {
    expect(extractBrandName('Juan Quiroga - Filmmaker & Editor de Video')).toBe('Juan Quiroga');
    expect(extractBrandName('Juan Quiroga – Filmmaker')).toBe('Juan Quiroga');
    expect(extractBrandName('Juan Quiroga | Portfolio')).toBe('Juan Quiroga');
    expect(extractBrandName('Juan Quiroga')).toBe('Juan Quiroga');
  });

  it('devuelve el fallback por defecto si el título está vacío', () => {
    expect(extractBrandName(undefined)).toBe('Juan Quiroga');
    expect(extractBrandName('   ')).toBe('Juan Quiroga');
  });
});

describe('extractEmailAddress', () => {
  it('prioriza settings.email y cae a un mailto: en socialLinks', () => {
    expect(
      extractEmailAddress({
        heroTitle: 'Juan',
        heroSubtitle: 'Sub',
        email: 'hola@juanquiroga.com.ar',
      }),
    ).toBe('hola@juanquiroga.com.ar');

    expect(
      extractEmailAddress({
        heroTitle: 'Juan',
        heroSubtitle: 'Sub',
        socialLinks: [
          { platform: 'other', label: 'Email', url: 'mailto:contacto@juan.com?subject=Hola' },
        ],
      }),
    ).toBe('contacto@juan.com');

    expect(extractEmailAddress(null)).toBeNull();
  });
});

describe('buildContactLinks', () => {
  it('consolida socialLinks, whatsappNumber y email sin duplicados y detecta mailto:', () => {
    const settings: SiteSettings = {
      heroTitle: 'Juan Quiroga',
      heroSubtitle: 'Filmmaker',
      whatsappNumber: '+54 351 685-2234',
      email: 'hola@juanquiroga.com.ar',
      socialLinks: [
        { _key: 'ig', platform: 'instagram', label: 'Instagram', url: 'https://instagram.com/jq' },
        { _key: 'be', platform: 'behance', label: 'Behance', url: 'https://behance.net/jq' },
      ],
    };

    const links = buildContactLinks(settings);
    expect(links.map((item) => item.platform)).toEqual([
      'instagram',
      'behance',
      'whatsapp',
      'email',
    ]);
    expect(links.find((item) => item.platform === 'email')?.href).toBe(
      'mailto:hola@juanquiroga.com.ar',
    );
    expect(links.find((item) => item.platform === 'email')?.external).toBe(false);
  });

  it('no duplica WhatsApp ni Email cuando ya están cargados dentro de socialLinks', () => {
    const settings: SiteSettings = {
      heroTitle: 'Juan Quiroga',
      heroSubtitle: 'Filmmaker',
      whatsappNumber: '+54 351 685-2234',
      email: 'hola@juanquiroga.com.ar',
      socialLinks: [
        { _key: 'wa', platform: 'whatsapp', label: 'WhatsApp', url: 'https://wa.me/543516852234' },
        { _key: 'em', platform: 'other', label: 'Correo', url: 'mailto:hola@juanquiroga.com.ar' },
      ],
    };

    const links = buildContactLinks(settings);
    expect(links).toHaveLength(2);
    expect(links.map((item) => item.platform)).toEqual(['whatsapp', 'email']);
  });
});

describe('resolveHeaderContacts', () => {
  it('usa WhatsApp como CTA principal con mensaje precargado y prioriza Email en quickLinks', () => {
    const settings: SiteSettings = {
      heroTitle: 'Juan Quiroga - Filmmaker',
      heroSubtitle: 'Sub',
      whatsappNumber: '+54 351 685-2234',
      email: 'hola@juanquiroga.com.ar',
      socialLinks: [
        { _key: 'ig', platform: 'instagram', label: 'Instagram', url: 'https://instagram.com/jq' },
        { _key: 'yt', platform: 'youtube', label: 'YouTube', url: 'https://youtube.com/@jq' },
      ],
    };

    const resolved = resolveHeaderContacts(settings);

    expect(resolved.primaryCta?.platform).toBe('whatsapp');
    expect(resolved.primaryCta?.label).toBe('Contactame');
    expect(resolved.primaryCta?.href).toContain('https://wa.me/543516852234?text=');
    // No duplica WhatsApp en los íconos rápidos y pone Email primero
    expect(resolved.quickLinks.map((item) => item.platform)).toEqual([
      'email',
      'instagram',
      'youtube',
    ]);
    expect(resolved.emailAddress).toBe('hola@juanquiroga.com.ar');
  });

  it('usa Email como CTA principal si no hay WhatsApp configurado', () => {
    const settings: SiteSettings = {
      heroTitle: 'Juan Quiroga',
      heroSubtitle: 'Sub',
      email: 'hola@juanquiroga.com.ar',
      socialLinks: [
        { _key: 'ig', platform: 'instagram', label: 'Instagram', url: 'https://instagram.com/jq' },
      ],
    };

    const resolved = resolveHeaderContacts(settings);

    expect(resolved.primaryCta?.platform).toBe('email');
    expect(resolved.primaryCta?.href).toBe('mailto:hola@juanquiroga.com.ar');
    expect(resolved.quickLinks.map((item) => item.platform)).toEqual(['instagram']);
  });

  it('maneja configuración nula sin errores', () => {
    const resolved = resolveHeaderContacts(null);
    expect(resolved.primaryCta).toBeNull();
    expect(resolved.quickLinks).toEqual([]);
    expect(resolved.allLinks).toEqual([]);
    expect(resolved.emailAddress).toBeNull();
  });
});

describe('computeHeaderScrollFade', () => {
  it('mantiene opacidad 1 y posición 0 en el tope superior y ante overscroll negativo', () => {
    expect(computeHeaderScrollFade(0)).toEqual({
      opacity: 1,
      translateY: 0,
      isInteractive: true,
    });
    expect(computeHeaderScrollFade(-20)).toEqual({
      opacity: 1,
      translateY: 0,
      isInteractive: true,
    });
    expect(computeHeaderScrollFade(24)).toEqual({
      opacity: 1,
      translateY: 0,
      isInteractive: true,
    });
  });

  it('se desvanece de forma continua y determinista en el rango intermedio', () => {
    const midpoint = computeHeaderScrollFade(132, { startY: 24, endY: 240, maxOffsetY: -20 });
    expect(midpoint.opacity).toBeCloseTo(0.5, 5);
    expect(midpoint.translateY).toBeCloseTo(-10, 5);
    expect(midpoint.isInteractive).toBe(true);

    // En el mismo punto devuelve exactamente el mismo estado
    const midpointAgain = computeHeaderScrollFade(132, { startY: 24, endY: 240, maxOffsetY: -20 });
    expect(midpointAgain).toEqual(midpoint);
  });

  it('queda completamente oculto y sin interacción al superar el límite inferior', () => {
    expect(computeHeaderScrollFade(240)).toEqual({
      opacity: 0,
      translateY: -18,
      isInteractive: false,
    });
    expect(computeHeaderScrollFade(800)).toEqual({
      opacity: 0,
      translateY: -18,
      isInteractive: false,
    });
  });
});
