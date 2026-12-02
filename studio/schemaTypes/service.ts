import { defineField, defineType } from 'sanity';
import { orderRankField, orderRankOrdering } from '@sanity/orderable-document-list';

export const service = defineType({
  name: 'service',
  title: 'Servicio',
  type: 'document',
  orderings: [orderRankOrdering],
  fields: [
    orderRankField({ type: 'service' }),
    defineField({
      name: 'title',
      title: 'Nombre del servicio',
      type: 'string',
      description: 'Ej: "Contenido de alto impacto para redes sociales", "Edición y postproducción".',
      validation: (rule) => rule.required().min(2).max(120),
    }),
    defineField({
      name: 'description',
      title: 'Descripción breve',
      type: 'text',
      rows: 2,
      description: 'Opcional. Bajada corta de 1 línea para detallar el alcance del servicio.',
    }),
  ],
  preview: {
    select: {
      title: 'title',
      subtitle: 'description',
    },
  },
});
