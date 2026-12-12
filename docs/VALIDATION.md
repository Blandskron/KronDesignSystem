# Evidencia local · 12 diciembre 2026
Alfa 0.1.0-alpha.1 en Windows x64, Node 24.15.0. El estado de cada ciclo es parcial hasta cumplir su DoD. No hay release ni publicación.

| Ciclo | Resultado reproducible | Pendiente |
|---|---|---|
| 0 | AUDIT.md registra seis revisiones, referentes y decisiones. | Validar con titulares y revisar ramas de desarrollo antes de adoptar. |
| 1–2 | npm test pasó 4 pruebas, incluido presupuesto, licencias de assets, rutas, referencias, tipos, ciclos, duplicados entre grupos y contraste. | El parser JSON conserva la última clave repetida dentro de un mismo objeto. El formato no es DTCG completo. |
| 3–4 | npm run lint pasó. npm run browser -- --project=chromium pasó 7 escenarios en total. tests/catalog.spec.js incluye axe claro y oscuro, Tab, diálogo, RTL a 320 px, tres densidades y capturas de la primera vista en Windows. tests/interactions.spec.js cubre pestañas, Escape, filtro y contenido sin JS. | Revisar todos los estados y traducciones, ampliar contratos de organismos y cubrir componentes de IA, notificaciones y flujos complejos. |
| 5 | tests/patterns.spec.js verifica trece composiciones y acciones de chat, filtro e inspector. | Son ejemplos mínimos. Completar E2E individual y flujos de página. |
| 6 | tests/package.test.mjs y búsqueda Python navigation -d ux -n 1 devolvieron 12 entradas y Sticky Navigation respectivamente. | Verificar descubrimiento real por proveedor. |
| 7–8 | Catálogo local con 16 fichas. Lighthouse sobre site servido por HTTP local. npm audit informó 0 vulnerabilidades. | Firefox y WebKit descargados pero fallaron al arrancar por DLL en Windows. Sin daemon Docker. CI Linux preparada, no ejecutada. Pendientes WebView, lectores de pantalla, zoom y revisión manual. |
| 9 | npm run fixtures y tests/integration.spec.js verificaron botón de 44 px en HTML, Django 6.1.4, React, Vue y Angular. Control externo aislado. | Ampliar a formularios y aplicaciones reales. |
| 10 | tests/pilot.spec.js activó y revirtió alias de Flow y Code en examples/pilot.html. | Sin integración en productos externos. |
| 11 | Dos npm pack consecutivos, SHA-256 DBA477D04012FFB5890CB0248B663C1DA4033FEBE60BCD4EF76FA2DD8C6E8FCD. kron.css gzip 3193 bytes. ZIP local con tres páginas y recursos. | Repetir desde checkout limpio, aprobar licencia, validar ámbito npm y autorizar distribución. |
| 12 | Registro experimental con diez identidades. | Revisar propuestas con cada producto. |

## Última medición Lighthouse
| Página | Rendimiento | Accesibilidad | Buenas prácticas | SEO |
|---|---:|---:|---:|---:|
| showcase | 100 | 100 | 100 | 100 |
| examples | 100 | 100 | 100 | 100 |
| templates | 98 | 100 | 100 | 100 |

Valores de una ejecución local, sujetos a variación. Informes locales no versionados en test-results/{showcase,examples,templates}.json. Para repetir, ejecutar npm run site, servir site en localhost y ejecutar Lighthouse para cada subdirectorio. Sin declaración de conformidad WCAG.
