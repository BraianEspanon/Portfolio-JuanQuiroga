import { defineConfig } from 'sanity';
import { structureTool, type StructureResolver } from 'sanity/structure';
import { visionTool } from '@sanity/vision';
import { orderableDocumentListDeskItem } from '@sanity/orderable-document-list';
import { schemaTypes } from './schemaTypes';

const projectId = process.env.SANITY_STUDIO_PROJECT_ID || 'kyaimwos';
const dataset = process.env.SANITY_STUDIO_DATASET || 'production';
const studioTitle =
  dataset === 'production'
    ? 'Portfolio Juan Quiroga'
    : `Portfolio Juan Quiroga (${dataset})`;

const SINGLETON_TYPES = new Set(['siteSettings']);
const SINGLETON_ACTIONS = new Set(['publish', 'discardChanges', 'restore']);

const structure: StructureResolver = (S, context) =>
  S.list()
    .title(studioTitle)
    .items([
      S.listItem()
        .title('Configuración del Sitio')
        .id('siteSettings')
        .child(S.document().schemaType('siteSettings').documentId('siteSettings')),
      S.divider(),
      orderableDocumentListDeskItem({
        type: 'project',
        title: 'Proyectos (Reels y Cortos)',
        S,
        context,
      }),
      orderableDocumentListDeskItem({
        type: 'reelGroup',
        title: 'Grupos de Reels',
        S,
        context,
      }),
      orderableDocumentListDeskItem({
        type: 'service',
        title: 'Servicios',
        S,
        context,
      }),
    ]);

export default defineConfig({
  name: 'default',
  title: studioTitle,

  projectId,
  dataset,

  plugins: [structureTool({ structure }), visionTool()],

  schema: {
    types: schemaTypes,
    templates: (templates) =>
      templates.filter(({ schemaType }) => !SINGLETON_TYPES.has(schemaType)),
  },

  document: {
    actions: (input, context) =>
      SINGLETON_TYPES.has(context.schemaType)
        ? input.filter(({ action }) => action && SINGLETON_ACTIONS.has(action))
        : input,
  },
});
