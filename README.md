# Portfolio Audiovisual — Juan Quiroga

[![CI](https://github.com/BraianEspanon/Portfolio-JuanQuiroga/actions/workflows/ci.yml/badge.svg)](https://github.com/BraianEspanon/Portfolio-JuanQuiroga/actions/workflows/ci.yml)
[![Security](https://github.com/BraianEspanon/Portfolio-JuanQuiroga/actions/workflows/security.yml/badge.svg)](https://github.com/BraianEspanon/Portfolio-JuanQuiroga/actions/workflows/security.yml)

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

## Sanity Studio (`studio/`)

El panel de administración vive en `studio/` con dependencias aisladas y soporte para dos datasets (`development` en local/previews y `production` en vivo):

```bash
cd studio
npm install
cp .env.example .env.local
npm run dev
```

| Comando (dentro de `studio/`) | Descripción |
| :--- | :--- |
| `npm run dev` | Levanta el Studio local contra el dataset configurado en `studio/.env.local` (`development`). |
| `npm run dev:prod` | Levanta el Studio local apuntando al dataset `production`. |
| `npm run typecheck` | Valida tipos de esquemas y configuración de Sanity. |
| `npm run build` | Compila el Studio en `studio/dist/`. |
| `npm run deploy` | Publica el Studio en Sanity Hosting forzando el dataset `production`. |

---

## Flujo de Ramas y CI/CD

* **`main`**: producción (despliegue automático en Cloudflare Pages con dataset `production`). Solo recibe Pull Requests desde `develop`.
* **`develop`**: integración / staging (preview fija en Cloudflare Pages con dataset `development`). Recibe Pull Requests desde ramas de trabajo.
* **CI/CD y Seguridad (DevSecOps)**:
  * `.github/workflows/ci.yml`: corre `typecheck`, `lint`, `test` y `build`.
  * `.github/workflows/branch-flow.yml`: valida que únicamente `develop` pueda mergearse en `main`.
  * `.github/workflows/studio.yml`: valida cambios en `studio/**` y despliega Sanity Studio automáticamente al mergear en `main`.
  * `.github/workflows/security.yml`: pipeline continuo de **SAST** (CodeQL sobre TypeScript/JavaScript y GitHub Actions), **Secret Detection** (Gitleaks con reglas personalizadas en `.gitleaks.toml`), **SCA** (Dependency Review en PRs) y verificación de variables públicas `VITE_*`.
  * `.github/dependabot.yml`: enruta los PRs de **Dependabot Security Updates** hacia `develop` para `/`, `/studio` y `github-actions` (con `open-pull-requests-limit: 0` para evitar PRs de actualizaciones rutinarias sin CVE).
  * `public/_headers`: headers de seguridad HTTP (`Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`) servidos por Cloudflare Pages.
  * Política de reporte responsable en [SECURITY.md](./SECURITY.md).
