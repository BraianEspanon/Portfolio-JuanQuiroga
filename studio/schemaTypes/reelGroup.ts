import { defineField, defineType } from 'sanity';
import { orderRankField, orderRankOrdering } from '@sanity/orderable-document-list';

export const reelGroup = defineType({
  name: 'reelGroup',
  title: 'Grupo de Reels',
  type: 'document',
  orderings: [orderRankOrdering],
  fields: [
    orderRankField({ type: 'reelGroup' }),
    defineField({
      name: 'title',
      title: 'Nombre del grupo',
      type: 'string',
      description: 'Ej: "VexyHost", "Marcas & Eventos". Sirve para organizarlos en Studio y opcionalmente mostrarlo en la web.',
      validation: (rule) => rule.required().min(2).max(80),
    }),
    defineField({
      name: 'showTitle',
      title: 'Mostrar título en el portfolio',
      type: 'boolean',
      initialValue: true,
      description:
        'Si lo apagás, los Reels de este grupo igual se mantienen juntos en su propia fila separada por un espacio limpio, pero sin texto arriba.',
    }),
  ],
  preview: {
    select: {
      title: 'title',
      showTitle: 'showTitle',
    },
    prepare({ title, showTitle }) {
      return {
        title: title || 'Grupo sin nombre',
        subtitle: showTitle === false ? 'Solo separación (título oculto)' : 'Título visible en la web',
      };
    },
  },
});
