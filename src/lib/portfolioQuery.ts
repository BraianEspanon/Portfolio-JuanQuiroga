/**
 * Consulta GROQ consolidada: obtiene proyectos, servicios y configuración global
 * en una única petición HTTP cacheada contra Sanity APICDN.
 *
 * Se mantiene en un módulo sin dependencias de navegador para poder reutilizarla
 * tanto en el cliente React como en el prerrenderizado SEO durante el build de Vite.
 */
export const PORTFOLIO_DATA_QUERY = /* groq */ `{
  "projects": *[_type == "project"] | order(orderRank asc, _createdAt desc) {
    _id,
    title,
    category,
    role,
    reelGroup-> {
      _id,
      title,
      showTitle,
      orderRank
    },
    thumbnail,
    "videoFileUrl": videoFile.asset->url,
    externalVideoUrl,
    orderRank
  },
  "services": *[_type == "service"] | order(orderRank asc, _createdAt asc) {
    _id,
    title,
    description,
    orderRank
  },
  "siteSettings": *[_type == "siteSettings"][0] {
    avatar,
    heroTitle,
    heroSubtitle,
    archiveUrl,
    whatsappNumber,
    email,
    socialLinks[] {
      _key,
      platform,
      label,
      url
    },
    seo {
      metaDescription,
      ogImage
    }
  }
}`;
