# Portfolio Audiovisual — Juan Quiroga

Portfolio web one-page para **Juan Quiroga (Filmmaker, Editor de Video & Diseñador de Sonido)**, diseñado con foco en velocidad mobile, reproducción multimedia fluida y administración de contenido sin tocar código.

La definición técnica completa, el modelo de datos y la estrategia multimedia están documentados en [ARCHITECTURE.md](./ARCHITECTURE.md).

---

## Stack Tecnológico

* **Frontend:** React 19 + TypeScript + Vite + Tailwind CSS v4
* **Animaciones e Íconos:** Motion (`motion`) + Lucide React
* **CMS & Medios Cortos:** Sanity.io (CDN de imágenes WebP/AVIF + Reels MP4 livianos)
* **Streaming de Piezas Largas:** YouTube (Oculto) / Vimeo
* **Tests y Calidad:** Vitest + ESLint + TypeScript estricto
* **Hosting & CI/CD:** Cloudflare Pages + GitHub Actions

---

## Desarrollo Local

### Requisitos
* Node.js `>= 22`
* npm

### Instalación y arranque
```bash
npm install
cp .env.example .env.local
npm run dev
```

*(Si aún no tenés cargadas las variables de Sanity en `.env.local`, la aplicación inicia igualmente en modo seguro sin credenciales).*

### Scripts disponibles
| Comando | Descripción |
| :--- | :--- |
| `npm run dev` | Levanta el servidor de desarrollo de Vite (`http://localhost:5173`). |
| `npm run typecheck` | Valida tipos con TypeScript (`tsc -b --noEmit`). |
| `npm run lint` | Ejecuta ESLint sobre el proyecto. |
| `npm test` | Corre los tests unitarios con Vitest. |
| `npm run test:watch` | Corre Vitest en modo watch. |
| `npm run build` | Compila el bundle de producción en `dist/`. |
| `npm run preview` | Sirve localmente el build de `dist/`. |

---

## Flujo de Ramas y CI/CD

* **`main`**: producción (despliegue automático en Cloudflare Pages). Solo recibe Pull Requests desde `develop`.
* **`develop`**: integración / staging (preview fija en Cloudflare Pages). Recibe Pull Requests desde ramas de trabajo.
* **CI Automático**:
  * `.github/workflows/ci.yml`: corre `typecheck`, `lint`, `test` y `build`.
  * `.github/workflows/branch-flow.yml`: valida que únicamente `develop` pueda mergearse en `main`.
