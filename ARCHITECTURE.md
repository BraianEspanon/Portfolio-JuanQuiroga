# Arquitectura del Proyecto: Portfolio Audiovisual (Juan Quiroga)

Este documento define la arquitectura técnica, el stack tecnológico, la estrategia multimedia y el modelo de datos para el desarrollo del portfolio web de **Juan Quiroga (Filmmaker, Editor de Video & Diseñador de Sonido)**.

El objetivo principal es migrar el sitio actual en Carrd (`juanquiroga.carrd.co`) hacia una aplicación web **one-page** moderna, rápida en dispositivos móviles, con **reproducción de video fluida** y **100% autoadministrable** desde un único panel, manteniendo un costo operativo de **\$0**.

---

## 1. Visión General de la Arquitectura

El sistema sigue un patrón **JAMstack / Headless** desacoplado en tres capas simples:

1. **Capa de Presentación (Frontend One-Page):** Aplicación React + Vite enfocada en carga instantánea, estética cinematográfica oscura y reproducción en un **`VideoModal`** optimizado para mobile y escritorio (sin recargas ni rutas innecesarias).
2. **Capa de Contenido y Medios Cortos (Sanity CMS + CDN):** Panel de administración visual (`Sanity Studio`), API de datos estructurados, CDN de imágenes optimizadas al vuelo (`WebP`/`AVIF`) y almacenamiento de **Reels en MP4 liviano** para reproducir con `<video>` nativo sin logos.
3. **Capa de Streaming para Piezas Largas (YouTube Oculto / Vimeo):** Alojamiento externo con streaming adaptativo (480p–4K) y ancho de banda ilimitado para cortometrajes y documentales (reemplazando los embebidos de Google Drive actuales).

### Diagrama de Flujo de Datos

```text
[Cliente / Filmmaker]
       │
       ├──► Sube Cortometrajes / Largos ────► [YouTube Oculto / Vimeo]
       │                                                 │
       ├──► Sube Portadas, Avatar y Reels MP4 ──┐        │
       │    (directo desde el panel)            │        │
       ▼                                        ▼        ▼
[Sanity Studio (CMS)] ──► [Sanity CDN (Imágenes WebP/AVIF + Reels MP4)]
       │
       │ (API CDN / GROQ en formato JSON, useCdn: true)
       ▼
[Frontend React + Vite (One-Page)] ──(Build & Deploy)──► [Cloudflare Pages]
       │
       ▼
[Usuario Final / Reclutador / Cliente]
```

### Rutas de Escalabilidad Futura (sin reescribir el frontend)
* **Cloudflare R2 (tráfico ilimitado gratis):** Si en el futuro el volumen o el tráfico de los Reels en MP4 se acerca a los límites del plan gratuito de Sanity, los `.mp4` pueden migrarse a un bucket público en Cloudflare R2 (10 GB gratis y **\$0 de ancho de banda/egress**). El componente `<video src={url} />` sigue funcionando sin cambios.
* **Bunny Stream (desde ~\$1/mes) o Cloudflare Stream (desde ~\$5/mes):** Si en algún momento Juan desea eliminar por completo el branding de YouTube también en **cortometrajes largos** manteniendo streaming adaptativo HLS en mobile, basta con alojar allí los videos y conectar la URL en `MediaPlayer`.

---

## 2. Stack Tecnológico

### Frontend
* **Core:** React 19 + TypeScript (tipado estricto para los modelos de Sanity).
* **Bundler:** Vite (desarrollo ágil y empaquetado liviano para producción).
* **Estilos:** Tailwind CSS (*mobile-first*, tema oscuro consistente y tipografía unificada).
* **Animaciones:** Framer Motion (`motion`) para apariciones al hacer scroll, microinteracciones visuales en tarjetas (zoom sutil, revelado de metadatos e ícono de Play) y transiciones del `VideoModal`.
* **Reproducción Multimedia (`MediaPlayer`):**
  * **Reels cortos:** Etiqueta nativa **`<video>`** con controles nativos del sistema operativo (experiencia fluida en iOS/Android, sin logos ni banners, y arranque con sonido al primer toque).
  * **Cortometrajes largos:** Embebido ligero `<iframe>` de **YouTube (`youtube-nocookie.com`) / Vimeo** montado bajo demanda únicamente al abrir el modal.
* **Íconos:** Lucide React.
* *(Nota: al ser una **one-page con `VideoModal`**, no se requiere `react-router-dom`, reduciendo complejidad y simplificando SEO/OpenGraph).*

### Gestión de Contenido y Medios Cortos (Backend as a Service)
* **Sanity.io (Plan Gratuito):**
  * Esquemas de datos definidos como código en TypeScript y ordenamiento *drag & drop* mediante `@sanity/orderable-document-list`.
  * Consumo de datos desde React mediante `@sanity/client` con `useCdn: true` (respuestas cacheadas en el edge, baja latencia y cuota generosa).
  * Optimización automática de imágenes (`WebP`/`AVIF`, tamaños adaptativos y *hotspot*) vía `@sanity/image-url`.
  * Alojamiento de archivos `file` (`.mp4`/`.webm`) para Reels cortos con reproductor nativo limpio.
  * **Despliegue de Sanity Studio:** Se mantiene en la carpeta `studio/` del repositorio, pero se despliega de forma independiente (`sanity deploy` en `*.sanity.studio` o subdominio `studio.dominio.com`) para mantener el bundle del portfolio liviano y evitar conflictos de dependencias con React 19.

### Streaming de Video Largo
* **YouTube (Oculto / Público) o Vimeo:** Alojamiento recomendado para cortometrajes y documentales (streaming adaptativo sin cortes en 4G/mobile y cero consumo de ancho de banda propio). Reemplaza los actuales enlaces `/preview` de Google Drive.

### Infraestructura, Ramas y CI/CD
* **Control de Versiones:** Git + GitHub con flujo de integración intermedia:
  * `main`: **Producción** (despliegue automático al sitio público en Cloudflare Pages).
  * `develop`: **Integración / Staging** (despliegue automático a URL fija de preview `develop.<proyecto>.pages.dev` para validar varias funcionalidades juntas con el cliente antes de pasar a producción).
  * `feat/*` y `fix/*`: ramas cortas creadas desde `develop` que se integran mediante Pull Request hacia `develop`.
* **CI/CD Automático (GitHub Actions):**
  * `.github/workflows/ci.yml`: ejecuta `npm ci`, `typecheck`, `lint`, `test` (Vitest) y `build` en cada `push` y Pull Request hacia `develop` y `main`.
  * `.github/workflows/branch-flow.yml`: valida que los Pull Requests hacia `main` provengan únicamente de `develop`.
  * `.github/workflows/studio.yml`: valida (`typecheck` + `build`) los cambios en `studio/**` y despliega automáticamente Sanity Studio al mergear en `main`.
* **Hosting & CD:** Cloudflare Pages (despliegue continuo por rama, SSL gratuito, ancho de banda ilimitado y uso comercial permitido).

---

## 3. Modelo de Datos (Esquemas del CMS)

El contenido dinámico en Sanity se reduce estrictamente a lo que el portfolio necesita, evitando campos vacíos y fricción para el cliente:

### A. `project` (Reels y Cortometrajes)
| Campo | Tipo | Descripción |
| :--- | :--- | :--- |
| `title` | `string` | Nombre del proyecto (ej. *"Reel de VexyHost"*, *"Cortometraje Vox Carnis"*). |
| `category` | `string` | `'reel'` (vertical `9:16`) \| `'shortfilm'` (horizontal `16:9`). Define automáticamente en qué sección se muestra y la proporción del modal/tarjeta. |
| `role` | `string` | *(Opcional)* Rol desempeñado (ej. *"Montajista"*, *"Director de Sonido - Asistente de Montaje"*). Usado principalmente en cortometrajes. |
| `reelGroup` | `reference` | *(Opcional, solo en Reels)* Referencia a `reelGroup` para agrupar Reels en su propia fila (con título visible u oculto). |
| `thumbnail` | `image` | Portada nítida con *hotspot* habilitado (servida por Sanity CDN en WebP/AVIF). |
| `videoFile` | `file` | *(Opcional)* MP4/WebM liviano subido directo en Sanity para **Reels** con reproductor nativo `<video>` limpio. |
| `externalVideoUrl` | `url` | *(Opcional)* URL de **YouTube o Vimeo** para **Cortometrajes** y videos largos. *(Validación en Sanity: debe completarse al menos `videoFile` o `externalVideoUrl`).* |
| `orderRank` | `string` | Gestionado por `@sanity/orderable-document-list` para ordenar proyectos arrastrando y soltando. |

### B. `reelGroup` (Grupos de Reels - Opcional)
| Campo | Tipo | Descripción |
| :--- | :--- | :--- |
| `title` | `string` | Nombre del grupo/serie (ej. *"VexyHost"*, *"Marcas & Eventos"*). |
| `showTitle` | `boolean` | Si está activo, muestra un subtítulo sutil sobre la fila del grupo; si está apagado, mantiene solo la separación visual sin texto. |
| `orderRank` | `string` | Ordenamiento *drag & drop* entre grupos vía `@sanity/orderable-document-list`. |

### C. `service` (Servicios Ofrecidos)
| Campo | Tipo | Descripción |
| :--- | :--- | :--- |
| `title` | `string` | Nombre del servicio (ej. *"Contenido de alto impacto para redes sociales"*, *"Edición y postproducción"*). |
| `description` | `text` | *(Opcional)* Breve bajada de 1 línea si el diseño incluye detalle por servicio. |
| `orderRank` | `string` | Ordenamiento *drag & drop* vía `@sanity/orderable-document-list`. |

### D. `siteSettings` (Configuración Global - Singleton)
| Campo | Tipo | Descripción |
| :--- | :--- | :--- |
| `avatar` | `image` | Foto de perfil circular para el Hero. |
| `heroTitle` | `string` | Título principal (ej. *"Juan Quiroga - Filmmaker & Editor de Video"*). |
| `heroSubtitle` | `string` | Bajada de presentación de 1–2 líneas debajo del título. |
| `archiveUrl` | `url` | Enlace al repositorio externo de proyectos adicionales (carpeta de Google Drive del bloque *"¿Querés ver el resto de mis proyectos?"*). |
| `whatsappNumber` | `string` | Número para el botón CTA *"Contactame"* y enlace en el footer. |
| `email` | `string` | Correo electrónico de contacto profesional. |
| `socialLinks` | `array` | Enlaces a Instagram, Behance, YouTube, etc. |
| `seo` | `object` | `metaDescription` y `ogImage` para la vista previa al compartir el portfolio en WhatsApp, Instagram o LinkedIn. |

---

## 4. Estructura de Directorios del Frontend

```text
├── public/                 # Activos estáticos (favicon, fuentes locales si aplica)
├── src/
│   ├── assets/             # Recursos gráficos internos
│   ├── components/         # Componentes UI reutilizables
│   │   ├── layout/         # Container, Footer
│   │   ├── media/          # ProjectCard (poster + hover visual), VideoModal, MediaPlayer
│   │   └── ui/             # Botones, Dividers, Badges
│   ├── hooks/              # Custom hooks (usePortfolioData)
│   ├── lib/                # Clientes y utilidades (sanityClient.ts, sanityImage.ts, videoUtils.ts)
│   ├── sections/           # Secciones de la one-page (Hero, ReelsGrid, ShortFilms, Services, ArchiveCTA)
│   ├── types/              # Interfaces TypeScript (Project, Service, SiteSettings)
│   ├── App.tsx             # Composición principal + estado global del VideoModal
│   └── main.tsx            # Punto de entrada de React
├── studio/                 # Esquemas y configuración de Sanity CMS (deploy independiente)
├── .env.example            # Variables públicas (VITE_SANITY_PROJECT_ID, VITE_SANITY_DATASET)
├── ARCHITECTURE.md         # Este documento
└── package.json
```

---

## 5. Estrategia de Rendimiento y UX Multimedia (Foco en Mobile)

La principal debilidad del sitio actual en Carrd es la reproducción de video en teléfonos (embebidos de Google Drive lentos, reproductores de YouTube dentro de tarjetitas de `139×247px` y arranque sin audio). Esta arquitectura lo corrige con las siguientes reglas:

1. **Grilla 100% basada en Imágenes (Sin Hover-to-Play):** Las tarjetas solo cargan su `thumbnail` optimizado por Sanity CDN (`auto=format`, `srcSet`). Las interacciones al pasar el cursor en escritorio son puramente visuales (zoom suave, gradiente e ícono de Play), garantizando carga instantánea y consistencia entre desktop y mobile.
2. **Reproducción en `VideoModal` Bajo Demanda:** Ningún `<video>` ni `<iframe>` existe en el DOM hasta que el usuario toca una tarjeta. Al abrirse:
   * El modal adapta su contenedor a la proporción de la categoría (`9:16` vertical a altura casi completa en mobile para Reels, `16:9` ancho completo para Cortometrajes).
   * Como la reproducción nace de un clic explícito del usuario, el video **arranca con sonido** desde el primer toque (crucial para evaluar edición y diseño sonoro).
   * Al cerrar el modal (botón `×`, clic fuera o tecla `Esc`), el reproductor se desmonta y el audio/descarga se detiene de inmediato.
3. **Reproductor Nativo para Reels + Adaptativo para Cortos:**
   * Los **Reels** usan `<video controls playsInline autoPlay>` desde Sanity CDN: controles nativos fluidos de iOS/Android, cero marcas de agua y pantalla completa sin trabas.
   * Los **Cortometrajes largos** usan `<iframe>` de YouTube Oculto (`youtube-nocookie.com`) / Vimeo dentro del modal para aprovechar streaming adaptativo en redes móviles sin cortes.
4. **Guía de Exportación para el Cliente (Sanity no transcodifica video):**
   * **Reels MP4 (`videoFile`):** MP4 (H.264), 1080×1920 vertical, opción **Fast Start / Web Optimized** activada (para que inicie en < 1 segundo sin esperar la descarga total), peso recomendado **< 15–20 MB**.
   * **Cortometrajes (`externalVideoUrl`):** Subir a **YouTube (Oculto)** o **Vimeo** y pegar la URL en Sanity. Evitar enlaces `/preview` de Google Drive.

---

## 6. Mejoras Clave respecto al Sitio Actual (Carrd)

* **Reproductor mobile resuelto:** Se reemplazan los iframes de Google Drive y las tarjetitas apretadas de Reels por un `VideoModal` amplio con `<video>` nativo para Reels y YouTube Oculto para Cortos.
* **Grilla balanceada y portadas limpias:** Portadas subidas en Sanity (sin recortes automáticos 16:9→9:16 de YouTube) y diseño de grilla sin huecos vacíos asimétricos.
* **Identidad visual unificada:** Se elimina la marca *"Made with Carrd"*, se unifica la tipografía, se corrige el scroll de la flecha del Hero y el texto de copyright (`All rights reserved`).
* **Seguridad y SEO simples:** Al ser una one-page, los meta tags OpenGraph estáticos en `index.html` cubren el 100% del sitio al compartir el link en WhatsApp/redes. En el frontend solo se exponen `VITE_SANITY_PROJECT_ID` y `VITE_SANITY_DATASET` (nunca tokens de escritura), con el dominio productivo registrado en *CORS Origins* de Sanity.

---

## 7. Fases de Implementación Sugeridas

* **Fase 1 (Setup):** Inicializar proyecto con Vite + React + TypeScript + Tailwind. Configurar repositorio en GitHub y despliegue inicial en Cloudflare Pages.
* **Fase 2 (CMS & Contenido):** Crear proyecto en Sanity.io, configurar los esquemas (`project`, `service`, `siteSettings`) con `@sanity/orderable-document-list`, desplegar `studio/` y migrar el contenido actual de Juan (exportando los Reels en MP4 web y subiendo los dos cortos a YouTube Oculto).
* **Fase 3 (UI & Reproducción):** Maquetar las secciones (`Hero`, `ReelsGrid`, `ShortFilms`, `Services`, `ArchiveCTA`, `Footer`) consumiendo Sanity con `useCdn: true`, e implementar `ProjectCard`, `VideoModal` y `MediaPlayer` unificado (`<video>` nativo + embebido YouTube/Vimeo).
* **Fase 4 (Pulido & Pruebas Mobile):** Sumar animaciones sutiles con Framer Motion, configurar OpenGraph/favicon, probar la reproducción con audio y pantalla completa en iOS Safari y Android Chrome, y capacitar a Juan en Sanity Studio.
