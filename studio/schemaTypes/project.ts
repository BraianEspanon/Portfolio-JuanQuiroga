import { defineField, defineType } from 'sanity';
import { orderRankField, orderRankOrdering } from '@sanity/orderable-document-list';

export const project = defineType({
  name: 'project',
  title: 'Proyecto',
  type: 'document',
  orderings: [orderRankOrdering],
  validation: (rule) =>
    rule.custom((doc) => {
      if (!doc) return true;
      const hasFile = Boolean(doc.videoFile);
      const hasUrl = Boolean(doc.externalVideoUrl);
      if (!hasFile && !hasUrl) {
        return 'Cargá un archivo MP4 liviano (para Reels) o pegá una URL de YouTube/Vimeo (para Cortometrajes).';
      }
      return true;
    }),
  fields: [
    orderRankField({ type: 'project' }),
    defineField({
      name: 'title',
      title: 'Título del proyecto',
      type: 'string',
      description: 'Ej: "Reel de VexyHost", "Cortometraje Vox Carnis".',
      validation: (rule) => rule.required().min(2).max(120),
    }),
    defineField({
      name: 'category',
      title: 'Categoría',
      type: 'string',
      description: 'Define en qué sección aparece y la proporción automática del reproductor.',
      initialValue: 'reel',
      options: {
        layout: 'radio',
        list: [
          { title: 'Reel vertical (9:16)', value: 'reel' },
          { title: 'Cortometraje / Pieza larga (16:9)', value: 'shortfilm' },
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'reelGroup',
      title: 'Grupo de Reels (opcional)',
      type: 'reference',
      to: [{ type: 'reelGroup' }],
      hidden: ({ document }) => document?.category !== 'reel',
      description:
        'Opcional. Agrupa este Reel en su propia fila junto con otros del mismo grupo (ej. "VexyHost").',
    }),
    defineField({
      name: 'role',
      title: 'Rol desempeñado',
      type: 'string',
      description: 'Opcional. Ej: "Montajista", "Director de Sonido - Asistente de Montaje".',
    }),
    defineField({
      name: 'thumbnail',
      title: 'Portada (Thumbnail)',
      type: 'image',
      description: 'Fotograma de alta calidad. Sanity la optimiza automáticamente a WebP/AVIF.',
      options: {
        hotspot: true,
      },
      fields: [
        defineField({
          name: 'alt',
          title: 'Texto alternativo (accesibilidad)',
          type: 'string',
          description: 'Descripción breve de la imagen (opcional).',
        }),
      ],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'videoFile',
      title: 'Video MP4 nativo (recomendado para Reels)',
      type: 'file',
      description:
        'Subí un MP4 (H.264 con Fast Start, 1080×1920, < 15–20 MB) para reproducir en el player nativo limpio sin logos.',
      options: {
        accept: 'video/mp4,video/webm',
      },
    }),
    defineField({
      name: 'externalVideoUrl',
      title: 'URL externa de YouTube / Vimeo (recomendado para Cortometrajes)',
      type: 'url',
      description:
        'Pegá el link de YouTube (Oculto o Público) o Vimeo. Evitar links de Google Drive.',
      validation: (rule) =>
        rule.uri({
          scheme: ['http', 'https'],
        }),
    }),
  ],
  preview: {
    select: {
      title: 'title',
      category: 'category',
      role: 'role',
      groupTitle: 'reelGroup.title',
      media: 'thumbnail',
    },
    prepare({ title, category, role, groupTitle, media }) {
      const categoryLabel = category === 'shortfilm' ? 'Cortometraje (16:9)' : 'Reel (9:16)';
      const extra = category === 'shortfilm' ? role : groupTitle || role;
      const subtitle = extra ? `${categoryLabel} · ${extra}` : categoryLabel;
      return {
        title: title || 'Proyecto sin título',
        subtitle,
        media,
      };
    },
  },
});
