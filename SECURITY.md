# Seguridad

Si encuentras una vulnerabilidad, no publiques los detalles en una incidencia. Contacta al mantenedor desde su [perfil de GitHub](https://github.com/Blandskron) e indica versión, impacto y pasos para reproducirla, sin secretos. El reporte privado de GitHub todavía no está activado. Está previsto en la tarea KDS-27 del [roadmap](docs/ROADMAP.md).

## Qué ejecuta KDS

- El paquete no tiene dependencias ni scripts de instalación. Sus hojas no cargan nada de otros sitios.
- `interactions.js` es opcional y no interpreta HTML.
- `npx @blandskron/design-system skill` solo escribe la guía en `.claude/skills` y `.agents/skills` del proyecto actual.
- Las pruebas de integración usan compiladores que no se incluyen en el sitio ni en el paquete.

## Si alojas el catálogo

Usa una política CSP con `default-src`, `script-src`, `style-src`, `img-src` y `font-src` en `'self'`, y `object-src` y `base-uri` en `'none'`. Las páginas publicadas en GitHub Pages todavía no la incluyen.

Antes de actualizar dependencias, revisa el lockfile, las licencias y los SVG.
