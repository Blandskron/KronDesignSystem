# Evidencia · 29 diciembre 2026

Versión 0.2.1, comprobada en Windows 11 x64 con Node 24. Lo que falta está en el [roadmap](ROADMAP.md) y la explicación de cada problema en la [auditoría](AUDIT.md).

| Qué se comprobó | Resultado | Cómo repetirlo |
|---|---|---|
| Compilación, tokens y licencias | 10 de 10 pruebas, con los contratos de las 27 clases y la guía para agentes. | `npm test` |
| Estilo y marcado | Sin errores | `npm run lint` |
| Integración | Un botón de 44 px en HTML, Django 6.1.4, React, Vue y Angular. Lo que está fuera de `.kron` no cambia. | `npm run fixtures` y `npm run browser` |
| Navegadores en Windows | 49 de 49 en tres motores. Dos pruebas más se omiten en Firefox y WebKit porque necesitan Chromium. | `npm run browser` |
| Navegadores en Linux | Los tres motores pasan en CI. | [Ejecuciones de CI](https://github.com/Blandskron/KronDesignSystem/actions) |
| Accesibilidad automática | axe sin infracciones en el catálogo y en los ejemplos de cada pieza, en claro y oscuro. | `npm run browser` |
| Contraste en cada estado | Texto a 4,5:1 en reposo, con cursor, con foco y pulsado, en 10 marcas y dos temas. Controles y foco a 3:1. | `npm run browser` |
| Elemento activo | Su fondo se distingue del de la página en las 10 marcas y los dos temas. En las marcas grises su texto no contrasta menos que el de los demás. | `npm test` |
| Dependencias | 0 vulnerabilidades | `npm audit` |
| Archivos publicados | El paquete y el ZIP salen de una copia limpia de la etiqueta. Sus huellas están en `SHA256SUMS.txt`. El paquete de npm es el mismo archivo. | [Versión 0.2.1](https://github.com/Blandskron/KronDesignSystem/releases/tag/v0.2.1) |
| Tamaño | `kron.css` 4.328 bytes comprimida, 23.633 sin comprimir | `npm test` |
| Defectos conocidos | 2 abiertos de 12. Son límites documentados, la raíz anidada y los tokens sin uso interno. | `node evals/defects.mjs` |
| Consumidores con la hoja nueva | Las portadas de KronIAM y KronPlan no cambian. La de KronRAG solo cambia en oscuro, en los enlaces. | [Resultado](ECOSYSTEM_VALIDATION.md#compatibilidad-antes-de-publicar) |
| Productos que lo usan | KronDocs, KronIAM, KronRAG, KronPlan y dos proyectos privados | [Ecosistema](ECOSYSTEM_VALIDATION.md) |
| Efecto en agentes | 72 entregas de un modelo. Las 12 hechas con la 0.2.0 quedaron sin fallos y cada una costó 46 % menos que con la 0.1. Es una señal, no una prueba. | [Mediciones](../evals/README.md) |

Sin comprobar todavía: lectores de pantalla, zoom al 400 %, alto contraste y WebView. axe no acredita conformidad WCAG.

## Última medición Lighthouse

Lighthouse 13.9.0 sobre `site` servido en local, el 29 de diciembre de 2026.

| Página | Rendimiento, mediana | Rango | Accesibilidad | Buenas prácticas | SEO |
|---|--:|--:|--:|--:|--:|
| Portada | 93,5 | 89 a 95, 4 veces | 100 | 100 | 100 |
| Catálogo | 91 | 84 a 96, 4 veces | 100 | 100 | 100 |
| Ejemplos | 99,5 | 97 a 100, 4 veces | 100 | 100 | 100 |
| Plantillas | 95,5 | 84 a 98, 6 veces | 100 | 100 | 100 |

El rendimiento queda por confirmar. El equipo estaba ocupado y Lighthouse midió su velocidad entre 454 y 988 puntos, una señal de que las pausas de la página están infladas. KDS-38 lo medirá en CI, donde las condiciones varían menos.

Para repetirlo, ejecuta `npm run site`, sirve `site` en localhost y pasa Lighthouse a cada página.

## Primera entrega · 12 diciembre 2026

Resultados registrados al publicar v0.1.0-alpha.1. Los pendientes que acompañaban a cada ciclo pasaron al [roadmap](ROADMAP.md#qué-pasó-con-kds-0-a-kds-12).

| Ciclo | Resultado reproducible |
|---|---|
| 0 | AUDIT.md registra seis revisiones, referentes y decisiones. |
| 1–2 | npm test pasó 4 pruebas, incluido presupuesto, licencias de assets, rutas, referencias, tipos, ciclos, duplicados entre grupos y contraste. |
| 3–4 | npm run lint pasó. npm run browser -- --project=chromium pasó 7 escenarios en total. tests/catalog.spec.js incluye axe claro y oscuro, Tab, diálogo, RTL a 320 px, tres densidades y capturas de la primera vista en Windows. tests/interactions.spec.js cubre pestañas, Escape, filtro y contenido sin JS. |
| 5 | tests/patterns.spec.js verifica trece composiciones y acciones de chat, filtro e inspector. |
| 6 | tests/package.test.mjs y búsqueda Python navigation -d ux -n 1 devolvieron 12 entradas y Sticky Navigation respectivamente. |
| 7–8 | Catálogo local con 16 fichas. npm audit informó 0 vulnerabilidades. [CI Linux del PR #1](https://github.com/Blandskron/KronDesignSystem/actions/runs/49004082344) con 21 pruebas superadas entre Chromium, Firefox y WebKit. |
| 9 | npm run fixtures y tests/integration.spec.js verificaron botón de 44 px en HTML, Django 6.1.4, React, Vue y Angular. Control externo aislado. |
| 10 | tests/pilot.spec.js activó y revirtió alias de Flow y Code en examples/pilot.html. |
| 11 | Paquete instalado desde npm y verificado por SHA-512. ZIP local con tres páginas y recursos. |
| 12 | Registro experimental con diez identidades. |

Lighthouse dio 100 en las cuatro categorías para showcase y examples, y 98 de rendimiento con 100 en las demás para templates.
