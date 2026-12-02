import { defineArrayMember, defineField, defineType } from 'sanity';

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Configuración del Sitio',
  type: 'document',
  fields: [
    defineField({
      name: 'avatar',
      title: 'Foto de perfil (Hero)',
      type: 'image',
      options: {
        hotspot: true,
      },
      fields: [
        defineField({
          name: 'alt',
          title: 'Texto alternativo',
          type: 'string',
          initialValue: 'Juan Quiroga',
        }),
      ],
    }),
    defineField({
      name: 'heroTitle',
      title: 'Título principal (Hero)',
      type: 'string',
      initialValue: 'Juan Quiroga - Filmmaker & Editor de Video',
      validation: (rule) => rule.required().min(2).max(120),
    }),
    defineField({
      name: 'heroSubtitle',
      title: 'Bajada de presentación (Hero)',
      type: 'text',
      rows: 2,
      initialValue:
        'Filmmaker, editor de video y diseñador de sonido con prioridad en narrativas visuales.',
      validation: (rule) => rule.required().min(5).max(260),
    }),
    defineField({
      name: 'archiveUrl',
      title: 'Link a archivo completo de proyectos',
      type: 'url',
      description:
        'URL externa (ej. carpeta de Google Drive) para el botón "¿Querés ver el resto de mis proyectos?".',
      validation: (rule) => rule.uri({ scheme: ['http', 'https'] }),
    }),
    defineField({
      name: 'whatsappNumber',
      title: 'Número de WhatsApp',
      type: 'string',
      description: 'Con código de país, ej: +54 351 685-2234.',
    }),
    defineField({
      name: 'email',
      title: 'Email de contacto',
      type: 'string',
      validation: (rule) => rule.email(),
    }),
    defineField({
      name: 'socialLinks',
      title: 'Redes sociales',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'socialLink',
          fields: [
            defineField({
              name: 'platform',
              title: 'Plataforma',
              type: 'string',
              options: {
                list: [
                  { title: 'Instagram', value: 'instagram' },
                  { title: 'WhatsApp', value: 'whatsapp' },
                  { title: 'Behance', value: 'behance' },
                  { title: 'YouTube', value: 'youtube' },
                  { title: 'LinkedIn', value: 'linkedin' },
                  { title: 'Vimeo', value: 'vimeo' },
                  { title: 'Otro', value: 'other' },
                ],
              },
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'label',
              title: 'Etiqueta visible / accesible',
              type: 'string',
              description: 'Ej: "Instagram", "Behance".',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'url',
              title: 'URL',
              type: 'url',
              validation: (rule) =>
                rule.required().uri({
                  scheme: ['http', 'https', 'mailto'],
                }),
            }),
          ],
          preview: {
            select: {
              title: 'label',
              subtitle: 'url',
            },
          },
        }),
      ],
    }),
    defineField({
      name: 'seo',
      title: 'SEO y Vista Previa en Redes (OpenGraph)',
      type: 'object',
      fields: [
        defineField({
          name: 'metaDescription',
          title: 'Descripción para Google y WhatsApp',
          type: 'text',
          rows: 2,
          validation: (rule) => rule.max(160),
        }),
        defineField({
          name: 'ogImage',
          title: 'Imagen de portada al compartir el link (1200×630 recomendado)',
          type: 'image',
          options: { hotspot: true },
        }),
      ],
    }),
  ],
  preview: {
    prepare() {
      return {
        title: 'Configuración del Sitio',
        subtitle: 'Hero, contacto, redes y SEO global',
      };
    },
  },
});
