# Política de Seguridad

## Controles automatizados activos

Este repositorio implementa controles continuos de seguridad en CI/CD:

* **SAST (CodeQL):** Análisis estático sobre TypeScript/JavaScript (`src/` y `studio/`) y los workflows de GitHub Actions.
* **Secret Detection (Gitleaks + Vite Env Guard):** Escaneo de historial y PRs con reglas específicas para tokens de Sanity (`sk...`) y bloqueo de credenciales bajo el prefijo `VITE_*`.
* **SCA (Dependabot + Dependency Review):** Monitoreo continuo de vulnerabilidades en `/`, `/studio` y `github-actions` (solo PRs de seguridad hacia `develop`, sin actualizaciones rutinarias), más bloqueo en Pull Requests ante vulnerabilidades de severidad `high` o superior.
* **Hardening de Runtime (`public/_headers`):** Política `Content-Security-Policy` restrictiva junto a headers de seguridad HTTP servidos en Cloudflare Pages.

## Reportar una vulnerabilidad

Si encontrás una vulnerabilidad de seguridad o una credencial expuesta en este repositorio:

1. **No abras un Issue público** con los detalles explotables.
2. Usá la pestaña **Security → Advisories → Report a vulnerability** de GitHub (Private Vulnerability Reporting) para reportarla de forma confidencial.
3. Incluí una descripción clara del impacto y los pasos para reproducirla. Se responderá a la brevedad para evaluar y remediar el hallazgo.
