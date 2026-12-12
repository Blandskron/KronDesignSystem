# Auditoría inicial · 12 diciembre 2026
Lectura estática de main. Sin ejecución de suites externas ni certificación de accesibilidad.

| Revisión y licencia | Evidencia | Decisión |
|---|---|---|
| [KronFlow](https://github.com/Blandskron/KronFlow/tree/658c839/frontend/design-system) Apache-2.0 | Tres niveles, base, átomos, moléculas, seis guías, theme-init y servicio Angular con spec. scripts/sync.mjs copia CSS y Angular, normaliza finales y detecta deriva con --check. assets/brand distingue #0F766E y #2DD4BF del isotipo. | Adoptar roles y control de deriva. Distribución versionada. Excluir CRM y persistencia Angular. |
| [KronCode](https://github.com/Blandskron/KronCode/tree/e08c1b7) sin licencia detectada | static/css/base.css usa #4f46e5 y #7c78f0, code-theme.css y parciales templates/base. | Probar Django aislado. Terracota requiere aprobación. Mantener sintaxis y terminal en editor. Sin copiar código. |
| [KronForge](https://github.com/Blandskron/KronForge/tree/ba55ea9) MIT | docs/BRAND_GUIDELINES.md prescribe naranja y ámbar, Sora e Inter. library, skills proyectadas, tests y validate.yml. | Magenta provisional. Referenciar procesos sin importar CLI. CONTRIBUTING pide rama acotada. Perfil BLK-ENG-001 localizado en KronFlow. |
| [KronLearn](https://github.com/Blandskron/KronLearn/tree/3fd6327/frontend) MIT | docs/DESIGN_SYSTEM.md especifica DTCG, tres niveles y tema sistema. kl-button, kl-icon, skeleton, specs y e2e/a11y.spec.ts. | Adoptar patrón de pruebas. Violeta existe en escala multicolor. Excluir progreso académico. |
| [KronDocs](https://github.com/Blandskron/KronDocs/tree/37a4ebd) MIT, redirección de AgenteIADocumental | docs/BRAND_GUIDELINES.md, frontend/src/shared/styles/tokens.css, Brand.tsx y tests/browser/krondocs-design-system.spec.js. Knowledge Blue #699BFF oscuro. | Revisar azul oscuro propuesto. Excluir recuperación documental y permisos. |
| [KronPlan](https://github.com/Blandskron/KronPlan/tree/6b18403) MIT | docs/DESIGN_SYSTEM.md y BRAND_GUIDELINES, static/brand y pruebas Django. Violeta, índigo y cian. | Ámbar pendiente. Separar selección de cartas de estimación. |

Flow, Docs y Plan incluyen UI UX Pro Max. Comparar scripts y datos de Flow con Next Level Builder d638695a reveló diferencias de versión. Preferir origen MIT trazable. npm view @blandskron/design-system devolvió E404, sin garantía de reserva o acceso.

[Carbon](https://www.carbondesignsystem.com/building-blocks/foundations/themes/overview) motiva roles invariantes por tema. [Fluent](https://fluent2.microsoft.design/design-tokens/) separa valores y alias. [Atlassian](https://atlassian.design/components/tokens/) distingue estados. [Spectrum](https://spectrum.adobe.com/page/design-tokens) guía la escala. [Material](https://m3.material.io/components/toolbars/specs) agrupa contratos por componente. [Primer](https://primer.style/product/components/token/guidelines/) distingue etiquetas removibles. [DTCG](https://www.designtokens.org/faq/) orienta el intercambio.
