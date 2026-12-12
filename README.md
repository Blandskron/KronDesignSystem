# KronDesignSystem — By BLANDSKRON

One Design System. Multiple Technologies. Infinite Products.

Vista previa 0.1.0-alpha.1, sin certificación WCAG. Instala la versión experimental con `npm install @blandskron/design-system@alpha` e importa `@blandskron/design-system/kron.css`. [Auditoría](docs/AUDIT.md) · [Roadmap](docs/ROADMAP.md) · [Arquitectura](ARCHITECTURE.md) · [Contratos](docs/COMPONENT_CATALOG.md)

## Usar sin Node

Desde la distribución estática copia dist con assets. Abre showcase/index.html sin conexión o incluye en tu aplicación lo siguiente.

```html
<link rel="stylesheet" href="dist/kron.css">
<main class="kron" data-theme="light" data-brand="kronflow" data-density="default">
  <button type="button" class="k-button">Guardar</button>
</main>
```

Para una marca usa core.css y brands/kronflow.css. Lee [integración](docs/INTEGRATION.md) y [temas](docs/THEMING.md). Las identidades son propuestas. Los ejemplos no envían información.

## Desarrollo desde Git

Con Node 24 y npm ejecuta npm ci y npm run site. Abre site/showcase/index.html, site/templates/index.html y site/examples/index.html. La carpeta site es el artefacto para GitHub Pages. Activar Pages, dominio y publicación requiere autorización. Para una release adjunta el comprimido del sitio y el tgz producido por npm pack tras cumplir [los controles](docs/QUALITY_GATES.md).

Ejecuta npm test y npm run lint. Para pruebas de integración instala uv y ejecuta npm run fixtures, npx playwright install y npm run browser. Los motores necesitan bibliotecas del sistema. La CI prepara Linux. Consulta [AGENTS.md](AGENTS.md) para seleccionar una skill y [CONTRIBUTING.md](CONTRIBUTING.md) para proponer cambios.
