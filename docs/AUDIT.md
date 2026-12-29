# Auditoría integral · 29 diciembre 2026

> Describe la versión 0.1.0-alpha.1. La 0.2.0 corrigió 13 de los 24 hallazgos y otros tres en parte. Cada fila de [Hallazgos](#hallazgos) indica su estado.

Revisa `main` en el commit 980c122 y el paquete npm 0.1.0-alpha.1. Cada afirmación se comprobó ejecutando, midiendo o leyendo la fuente. La revisión inicial del 12 de diciembre se conserva [al final](#precedentes--12-diciembre-2026).

## Conclusión

La base es sólida. El CSS pesa 3,2 KB comprimido, no depende de nada, se compila siempre igual y en 17 días lo adoptaron cuatro productos públicos y dos proyectos privados. Tres problemas limitan su valor:

1. **Hay un defecto grave que las pruebas no ven.** Un enlace con forma de botón pierde el contraste al pasar el cursor en las 20 combinaciones de marca y tema. Afecta al botón principal de las portadas públicas de KDS, KronIAM y KronRAG.
2. **La guía para agentes no llega a los agentes.** El paquete no la incluye y Claude Code no lee la carpeta donde está. Instalada a mano empeoró el resultado: fallaron 9 de 12 entregas, y ninguna con solo el paquete.
3. **Lo que falta en KDS se está escribiendo varias veces.** Los consumidores repiten 18 soluciones propias, y KronCode mantiene otro sistema con el mismo nombre y tokens distintos.

Las tareas del [roadmap](ROADMAP.md) responden a estos hallazgos en ese orden.

## Hallazgos

Los marcados con ◆ se reproducen con `node evals/defects.mjs`.

| ID | Prioridad | Hallazgo | Evidencia | Tarea |
|---|---|---|---|---|
| A-01 ◆ | P0 | `a.k-button` ilegible al pasar el cursor o pulsar. | Contraste entre 1,10 y 2,97 en 20 de 20 combinaciones. La regla `.kron a:hover` gana a `.kron .k-button`. El botón principal de la portada queda en 2,91. KronIAM y KronRAG lo heredan en seis enlaces, y en la portada de KronRAG baja a 1,13. | **Corregido en 0.2.0** · KDS-21, KDS-22 |
| A-02 ◆ | P0 | El paquete npm no lleva documentación ni guía para agentes. | `files` incluye solo `dist` y dos textos. Instalarlo añade 0 bytes al contexto de Claude Code. | **Corregido en 0.2.0** · KDS-33 |
| A-03 ◆ | P1 | Las tablas parten palabras. | 27 palabras cortadas a 390 px y 8 a 768 px en una tabla de seis columnas. En la medición, 3 de 4 tablas hechas con la guía actual ensancharon la página en el celular. | **Corregido en 0.2.0** · KDS-23 |
| A-04 ◆ | P1 | `interactions.js` ignora lo que se agrega después de cargar. | 0 de 2 pestañas activadas en contenido insertado, como hace cualquier aplicación React, Vue o Angular. | **Corregido en 0.2.0** · KDS-25 |
| A-05 ◆ | P1 | El estado ocupado no se distingue. | El botón se ve idéntico con y sin `aria-busy`, aunque su contrato lo anuncia. | **Corregido en 0.2.0** · KDS-24 |
| A-06 ◆ | P1 | La documentación no dice qué clase usar. | COMPONENT_CATALOG.md no menciona ninguna de las 21 clases. Hay que deducirlas del catálogo visual. | **Corregido en 0.2.0** · KDS-31, KDS-32 |
| A-07 | P1 | Los consumidores reescriben lo mismo. | 18 soluciones escritas por separado en dos o más de los cinco proyectos revisados. Detalle en [ECOSYSTEM_VALIDATION.md](ECOSYSTEM_VALIDATION.md). | Ciclo 0.4. En parte: la 0.2.0 trae ocho de esas soluciones, y falta que los productos retiren las suyas |
| A-08 | P1 | Existen dos sistemas llamados KDS. | KronCode mantiene `static/kds` con clases sin prefijo y otros nombres de token bajo `--kron-*`, además de skills homónimos. | KDS-61 |
| A-09 | P1 | `npm install @blandskron/design-system` instala la alfa sin avisar. | La etiqueta `latest` apunta a 0.1.0-alpha.1. Además, `package.json` fija la etiqueta `alpha` para todo, así que publicar 0.2.0 no lo corregiría. | KDS-26. En parte: `package.json` ya no fija `alpha`. Falta publicar la 0.2.0 en npm |
| A-10 | P1 | Los 12 skills no se activan ni sirven fuera de este repositorio. | Ante 36 peticiones naturales, el agente abrió el esperado en 11, y ocho de los doce no se abrieron nunca. Sus rutas apuntan a `docs/`, que un consumidor no tiene. | KDS-33, KDS-36 |
| A-11 ◆ | P2 | Una raíz `.kron` dentro de otra pierde la marca. | Restricción documentada en ARCHITECTURE.md, sin aviso al incumplirla. | KDS-34 |
| A-12 ◆ | P2 | Tokens sin uso y sin tipo. | 15 de 57 no los usa ninguna hoja. `tokens.json` pierde el tipo de cada valor. 32 declaraciones llevan valores fijos. | KDS-29, KDS-51 |
| A-13 | P2 | La suite falla en Windows. | 23 de 24. WebKit no enfoca el enlace de salto con Tab. En Linux pasa completa. | **Corregido en 0.2.0** · KDS-29 |
| A-14 | P2 | La evidencia publicada está desactualizada. | VALIDATION.md dice que Firefox y WebKit no arrancan en Windows y que no hay productos integrados. Ambas cosas cambiaron. | Corregido en esta revisión |
| A-15 | P2 | `ui-ux-pro-max` pesa más que el producto y a veces lo contradice. | 3,67 MB y 5.576 líneas de Python. Una consulta en español devolvió 0 resultados. Su generador recomienda otra tipografía desde un CDN y otra paleta. | KDS-37 |
| A-16 | P2 | La publicación no deja rastro verificable. | Paquete sin atestación de procedencia, acciones de CI fijadas por etiqueta y `main` sin protección. | KDS-27 |
| A-17 | P2 | SECURITY.md promete lo que no está activo. | El reporte privado de vulnerabilidades está desactivado y ninguna página incluye la política CSP descrita. | KDS-27. En parte: el texto ya describe solo lo que está activo |
| A-18 ◆ | P2 | KDS no sigue el tema del sistema. | Con preferencia oscura el fondo queda blanco. Está documentado, pero cada consumidor debe resolverlo. | **Corregido en 0.2.0** · KDS-46 |
| A-19 ◆ | P1 | Un interruptor se ve igual que una casilla. | Capturas idénticas con y sin `role="switch"`. En la medición, 8 de los 16 formularios hechos con KDS mostraron una casilla donde se pidió un interruptor. | **Corregido en 0.2.0** · KDS-24 |
| A-20 | P2 | Dependencias y controles que no se usan. | `prettier` y `stylelint-config-standard` están instalados sin uso. El linter aplica seis reglas. axe-core llega como dependencia indirecta. | **Corregido en 0.2.0** · KDS-29 |
| A-21 | P1 | La regresión visual no se comprueba en CI. | La comparación de capturas solo corre en Windows con Chromium. Cubre la primera vista del catálogo en dos temas. CI usa Linux. | KDS-38 |
| A-22 | P2 | El ejemplo de inicio del README deja la página a medias en modo oscuro. | Pone la raíz en `<main>`. Con `data-theme="dark"`, el resto de la página queda blanco. Las páginas de KDS la ponen en `<body>`. | **Corregido en 0.2.0** · KDS-29 |
| A-23 ◆ | P1 | El texto terciario no se lee bien sobre tarjetas. | Queda en 4,35:1 sobre `surface` en claro y en 4,38:1 sobre `raised` en oscuro. Solo una línea de DESIGN_TOKENS.md lo limita a `bg`. Causó los cuatro fallos de contraste de la medición. | **Corregido en 0.2.0** · KDS-21 |
| A-24 ◆ | P2 | Las etiquetas de estado no cambian de fondo. | El estado solo cambia el texto. Con la marca KronFlow, «Vencido» sale en rojo sobre verde claro. KronDocs reescribió la etiqueta. | **Corregido en 0.2.0** · KDS-24 |

## Por área

**Arquitectura.** Las tres decisiones de [ARCHITECTURE.md](../ARCHITECTURE.md) se cumplen en el código. El núcleo no conoce ningún framework y el CSS queda dentro de `@layer kron`, así que el consumidor siempre puede sobrescribirlo. Falta una fuente única para los componentes. El CSS, el catálogo visual, el documento de contratos y los skills describen lo mismo por separado y ya divergen.

**Tokens y componentes.** Los pares de color que revisa la compilación cumplen el contraste en ambos temas y las pruebas rechazan ciclos y referencias rotas. Una marca solo aporta un color. No hay escala tipográfica, y los consumidores la añadieron por su cuenta.

**Patrones y plantillas.** Las 13 plantillas existen y tienen prueba. Varias contienen un solo control, de modo que muestran un estilo pero no resuelven un flujo.

**Agentes.** El análisis de cada skill está en [AGENT_CAPABILITIES.md](AGENT_CAPABILITIES.md) y la medición en [evals](../evals/README.md).

**Documentación y adopción.** El README permite empezar. El resto es muy breve. Nueve de los diez documentos a los que apuntan los skills ocupan menos de 850 bytes, y el que lee el skill principal solo remite a otros.

**Accesibilidad.** axe no encuentra infracciones en el catálogo en los tres motores. Esa prueba no pasa el cursor, no abre diálogos ni muestra errores, y por eso no vio A-01. Siguen sin comprobar los lectores de pantalla, el zoom al 400 % y el alto contraste.

**Rendimiento.** La hoja completa ocupa 14,6 KB y 3,2 KB comprimida, frente a un presupuesto de 40 KB. Las dos fuentes suman 88,8 KB. El script opcional ocupa menos de 1 KB comprimido.

**Seguridad.** Sin vulnerabilidades conocidas en dependencias. El detector de secretos y su bloqueo al subir están activos. Quedan A-16 y A-17.

**Distribución y versiones.** El paquete publicado coincide byte a byte con una compilación local y con la suma registrada. Las reglas de versión están escritas, pero nada impide retirar una clase sin subir la versión mayor.

**Pruebas.** Cuatro pruebas de Node y ocho escenarios en tres navegadores. Cubren bien la compilación, el catálogo y la integración de un botón en cinco tecnologías. No cubren estados interactivos ni componentes uno por uno, y en CI no comparan capturas.

**Deuda técnica.** Baja en el código propio. Las hojas fuente del sistema suman 6,6 KB. La mayor carga es `ui-ux-pro-max`, copiado en cuatro repositorios con cuatro versiones distintas.

## Decisiones anteriores

| Decisión | Resultado de la revisión |
|---|---|
| Núcleo estático, sin dependencias en producción (ADR 001). | **Se mantiene.** Es lo que permitió adoptarlo desde Django, React y HTML sin cambios. |
| No anidar raíces `.kron` (ADR 001). | **Se mantiene.** El verificador debe avisar cuando ocurra. |
| Sin adaptadores de ejecución (ADR 002). | **Se mantiene.** KronDocs escribió 16 adaptadores de React. Se publicarían aparte si KronShield, el otro producto con React, adopta KDS. |
| Preferir elementos nativos (ADR 003). | **Se mantiene.** |
| Doce skills por especialidad. | **Se reemplaza.** La razón y los datos están en [AGENT_CAPABILITIES.md](AGENT_CAPABILITIES.md). |
| Diez marcas experimentales. | **Se mantienen como propuesta.** Ninguna tiene aprobación registrada, aunque KronDocs, KronIAM y KronPlan ya usan la suya. KronRAG, KronMCP y KronLLM pidieron una propia. |
| Pilotos simulados con Flow y Code. | **Se sustituyen** por los productos que ya usan KDS de verdad. |

## Cómo se comprobó

```sh
npm ci && npm test && npm run lint && npm run fixtures
npm run browser
node evals/defects.mjs          # defectos marcados con ◆
node evals/client-context.mjs   # qué recibe Claude Code, sin gastar
```

La comparación con el paquete publicado se hizo descargándolo con `npm pack` y comparando sus archivos con `dist`. El ecosistema se revisó solo en lectura, con una búsqueda de código en las dos organizaciones de GitHub.

## Lo que queda sin comprobar

- Lectores de pantalla, zoom al 400 %, alto contraste y WebView.
- El rendimiento según Lighthouse. Varió entre 84 y 100 en un equipo ocupado.
- KronAstro, que no se encontró en GitHub ni en este equipo.
- La calidad visual, que necesita revisión humana. La hoja para hacerlo a ciegas se genera con `node evals/agentic/sheet.mjs`.

## Precedentes · 12 diciembre 2026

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

[Carbon](https://www.carbondesignsystem.com/building-blocks/foundations/themes/overview) motiva roles invariantes por tema. [Fluent](https://fluent2.microsoft.design/design-tokens/) separa valores y alias. [Atlassian](https://atlassian.design/components/tokens/) distingue estados. [Spectrum](https://spectrum.adobe.com/page/design-tokens) guía la escala. [Material](https://m3.material.io/components/toolbars/specs) agrupa contratos por componente. [Primer](https://primer.style/product/components/token/guidelines/) distingue etiquetas removibles. [DTCG](https://www.designtokens.org/faq/) orienta el intercambio. La comparación actualizada está en [RESEARCH.md](RESEARCH.md).
