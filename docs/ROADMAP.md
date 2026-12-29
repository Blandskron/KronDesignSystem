# Roadmap

Única fuente oficial del trabajo pendiente de KronDesignSystem. Reemplaza los ciclos 0 a 12 y reúne los pendientes que estaban en VALIDATION.md, en las propuestas de KronDocs y en las decisiones de otros productos. Revisado el 29 de diciembre de 2026 a partir de la [auditoría](AUDIT.md).

- [En pausa](#en-pausa)
- [Ciclos](#ciclos)
- [0.2 · Confiable](#02--confiable)
- [0.3 · Al alcance del agente](#03--al-alcance-del-agente)
- [0.4 · Lo que piden los consumidores](#04--lo-que-piden-los-consumidores)
- [0.5 · Interoperable](#05--interoperable)
- [0.6 · Un solo KDS](#06--un-solo-kds)
- [1.0 · Estable](#10--estable)
- [Qué pasó con KDS-0 a KDS-12](#qué-pasó-con-kds-0-a-kds-12)
- [Peticiones de otros productos](#peticiones-de-otros-productos)
- [Cómo se mantiene](#cómo-se-mantiene)

## En pausa

Desde el 29 de diciembre de 2026 KDS se queda en la 0.2.1, por decisión del titular. Quien ya lo usa no nota la pausa, porque lleva su copia o fija una versión exacta.

| Entra durante la pausa | Espera |
|---|---|
| Un defecto que afecte a quien usa KDS, como versión de parche | Las tareas de los ciclos 0.3 a 1.0 |
| Una corrección de seguridad | Piezas, marcas y herramientas nuevas |

Se retoma cuando lo pida el titular. Conviene proponérselo si KDS bloquea a un producto o si dos productos necesitan la misma pieza.

**Por dónde retomar**

1. **KDS-47.** Llevar la 0.2.1 a KronRAG, que es quien nota la corrección, y actualizar KronDocs, que sigue en la 0.1.
2. **KDS-101.** Revisar con lector de pantalla. Es lo que las pruebas automáticas no pueden decir.
3. **KDS-27.** Publicar desde CI, para que una corrección no dependa de un equipo ni de una sesión de npm.

## Ciclos

Cada ciclo es una versión publicable. Un ciclo empieza cuando el anterior cumple su cierre.

| Ciclo | Resultado para quien usa KDS | Medida principal | Hoy | Meta |
|---|---|---|---|---|
| **0.2** | Lo que ya existe funciona en todos sus estados. | Defectos abiertos en `evals/defects.mjs` | 2 de 12 | 5 o menos |
| **0.3** | Personas y agentes saben qué usar y pueden comprobarlo. | Clases documentadas | 27 de 27 | Todas |
| | | Clientes de agentes que cargan la guía desde el paquete | 1 de 3 | 3 de 3 |
| **0.4** | Los productos dejan de escribir piezas propias. | Soluciones repetidas en dos o más productos | 18 | 3 o menos |
| **0.5** | KDS se adapta a otras marcas, herramientas y frameworks. | Marcas con aprobación registrada | 0 de 10 | 6 |
| **0.6** | Un solo sistema con ese nombre en todo Kron. | Sistemas llamados KDS | 2 | 1 |
| **1.0** | Se puede depender de KDS sin temor a rupturas. | [Criterios de versión estable](QUALITY_GATES.md#versión-10) | 2 de 12 | 12 de 12 |

**Prioridad.** P0 impide usar KDS con confianza o bloquea el ciclo. P1 aporta valor directo a un consumidor. P2 mejora algo que ya funciona. P3 espera una necesidad demostrada.

**Esfuerzo.** S cambia una pieza o un archivo. M cambia varias piezas sin romper la API. L agrega una pieza pública nueva o involucra otro repositorio.

## 0.2 · Confiable

**Objetivo.** Corregir lo que falla en lo ya publicado y dejar pruebas que lo habrían detectado.

**Entrega.** Versión 0.2.0 publicada con procedencia, prueba de todos los estados y comprobación previa en los productos que usan KDS.

| ID | Tarea | Prioridad | Impacto / esfuerzo | Depende de | Riesgo | Se acepta cuando |
|---|---|:-:|:-:|---|---|---|
| KDS-21 | Corregir el contraste de `a.k-button` al pasar el cursor y al pulsar, y el de `tertiary` sobre `surface` y `raised`. | P0 | Alto / S | — | Un consumidor pudo haberlo parcheado. Revisar KronIAM y KronRAG. | A-01 y A-23 figuran como corregidos y el botón de la portada supera 4,5:1. **Cumplido:** `tests/states.spec.js`. |
| KDS-22 | Probar todos los estados en las 10 marcas y ambos temas. Incluye reposo, cursor, foco, pulsado, deshabilitado, ocupado e inválido. | P0 | Alto / M | KDS-21 | Suite lenta. Basta con un motor. | Reintroducir A-01 hace fallar `npm run browser`. La prueba añade menos de 30 segundos. **Cumplido:** la matriz tarda 2 segundos en Chromium, y ocho defectos reintroducidos a propósito la hicieron fallar. |
| KDS-23 | Tablas que no parten palabras, con un contenedor desplazable que recibe el foco. | P1 | Alto / S | — | Los identificadores largos sí deben poder partirse, de forma opcional. | 0 palabras partidas a 390 y 768 px. La página no se desborda a 320 px, tampoco con texto oculto dentro de la tabla. **Cumplido:** `.k-scroll`, probado en tres motores. |
| KDS-24 | Estados que se distinguen. Botón ocupado, interruptor distinto de una casilla y etiquetas con fondo propio en cada estado. | P1 | Medio / S | KDS-22 | Depender solo del color o de la animación. | A-05, A-19 y A-24 corregidos, también con movimiento reducido y alto contraste. **Cumplido:** también sin movimiento y con alto contraste. |
| KDS-25 | Activar pestañas, ayudas y comandos en contenido agregado después de cargar. | P1 | Medio / S | — | Activar dos veces el mismo elemento. | A-04 corregido y una prueba que monta y desmonta desde React. **Cumplido:** prueba con React en tres motores. |
| KDS-26 | Publicar en `latest` solo versiones sin sufijo y en `next` las previas. Hoy `package.json` envía todo a `alpha`. | P1 | Medio / S | Autorización para publicar | Cambia lo que recibe quien instala sin versión. | `npm view @blandskron/design-system dist-tags` lo muestra y el README lo explica. **Cumplido:** `latest` apunta a la 0.2.0 y la alfa queda en `alpha`. |
| KDS-27 | Publicar desde CI con procedencia. Fijar acciones por commit, proteger `main`, activar el reporte privado y aplicar la política CSP. | P1 | Alto / M | Autorización para cambiar ajustes | Bloquear al único mantenedor. Documentar la salida de emergencia. | `npm audit signatures` confirma la procedencia y SECURITY.md describe solo lo que está activo. |
| KDS-28 | Abrir las páginas públicas de los consumidores con la hoja candidata antes de publicar. | P1 | Alto / M | — | Esas páginas cambian por su cuenta. Fijar su commit. | KronIAM, KronRAG y KronPlan se ven igual, o cada diferencia queda explicada en el CHANGELOG. **Cumplido:** `evals/consumers.mjs`. En reposo no cambia ningún píxel de las tres portadas. |
| KDS-29 | Limpiar. Retirar dependencias y tokens sin uso, aplicar reglas estándar al linter, y corregir la prueba de WebKit en Windows y el ejemplo de inicio del README. | P2 | Bajo / S | KDS-28 | Retirar un token que alguien usa. Buscar antes en los consumidores. | 24 de 24 pruebas en Windows y ninguna dependencia sin uso. **En parte:** quedan 14 tokens sin uso interno, que se conservan para los consumidores. |

**Cierre.** `npm test`, `npm run browser` y `node evals/defects.mjs` cumplen lo anterior en Windows y Linux. La versión 0.2.0 se publicó el 29 de diciembre de 2026 en GitHub y npm. Solo KDS-27 sigue sin empezar, porque cambia ajustes de GitHub y npm que decide el titular.

## 0.3 · Al alcance del agente

**Objetivo.** Que quien instale el paquete sepa qué usar y pueda comprobar el resultado, sea una persona o un agente. El diseño está en [TARGET_ARCHITECTURE.md](TARGET_ARCHITECTURE.md).

**Entrega.** Contratos JSON, catálogo y `llms.txt` generados, un skill dentro del paquete, el verificador y una medición completa.

| ID | Tarea | Prioridad | Impacto / esfuerzo | Depende de | Riesgo | Se acepta cuando |
|---|---|:-:|:-:|---|---|---|
| KDS-31 | Un contrato JSON por componente con su clase, elementos, variantes, estados, tokens, nombre accesible y ejemplo. | P0 | Alto / M | KDS-22 | Que sea otra copia por mantener. | Quitar una clase del CSS o del contrato hace fallar `npm test`. 21 de 21 clases cubiertas. **Cumplido:** 27 de 27 clases en `components/contracts.mjs`. |
| KDS-32 | Generar desde el contrato el catálogo escrito, `llms.txt` y los tipos. | P1 | Alto / S | KDS-31 | Texto pobre. Las notas humanas viven en el contrato. | CI falla si lo generado no coincide con lo guardado. Lighthouse valida `llms.txt`. **En parte:** se generan el catálogo, `llms.txt` y `contracts.json`. Faltan los tipos y la revisión con Lighthouse. |
| KDS-33 | Incluir en el paquete un solo skill de consumo y un comando que lo instale en cada cliente. | P0 | Alto / M | KDS-24, KDS-31 | Los clientes cambian sus rutas. Una guía también enseña los defectos del sistema, como la casilla en lugar del interruptor. | Claude Code, Codex y Gemini CLI lo muestran en un proyecto limpio. **En parte:** el paquete trae el skill y el comando. Se comprobó en Claude Code, con [12 de 12 entregas sin fallos](../evals/README.md#resultados-del-29-de-diciembre-de-2026), y faltan los otros dos. |
| KDS-34 | Llevar a producto el verificador `kds check`, con salida breve y JSON. | P1 | Medio / M | KDS-31 | Avisos falsos que un agente intente corregir. En la medición no provocó ninguna corrección. KDS-35 decide si sigue en el flujo del agente. | Detecta los defectos sembrados, no señala nada en seis páginas correctas hechas con KDS y funciona desde cualquier carpeta del proyecto. |
| KDS-35 | Repetir la medición con dos modelos, 30 ejecuciones por condición y dos tareas más exigentes. Una de marca y otra que extienda una pantalla existente. | P0 | Alto / M | KDS-33, KDS-34 | Costo. Hay tope de gasto y se puede reanudar. | Los resultados se publican con su intervalo. Lo que no mejora ni abarata se retira. |
| KDS-36 | Reducir los 12 skills según [su evaluación](AGENT_CAPABILITIES.md). | P1 | Medio / S | KDS-33 | Perder una regla útil. | Quedan tres como máximo, cada regla actual tiene un destino y los tres se abren en dos de cada tres peticiones de `evals/agentic/activation.mjs`. Hoy lo logran cuatro de doce. |
| KDS-37 | Sacar `ui-ux-pro-max` del repositorio y fijar su versión desde KronForge. | P1 | Medio / S | KronForge 4.5 | Que otro producto lea esta copia. | El repositorio pesa 3,7 MB menos y no quedan referencias rotas. |
| KDS-38 | Comparar capturas de cada componente en CI, a partir de los ejemplos del contrato, y pasar allí Lighthouse a las páginas públicas. | P1 | Alto / M | KDS-31 | Diferencias entre sistemas operativos. Generarlas solo en Linux. | Un cambio visual deliberado en un componente hace fallar CI y señala cuál. Las cuatro páginas cumplen los valores de Lighthouse en tres ejecuciones seguidas. |
| KDS-39 | Actualizar la ficha de KDS en KronRegistry. | P2 | Medio / S | KDS-32, autorización | — | La ficha enlaza el skill, `llms.txt` y pruebas de más de un componente. |

**Cierre.** Un proyecto nuevo con solo `npm install` y el comando de instalación obtiene la guía en los tres clientes. La medición de KDS-35 está publicada.

## 0.4 · Lo que piden los consumidores

**Objetivo.** Sustituir lo que dos o más productos escribieron por su cuenta. Cada pieza entra con contrato, estados probados y un producto que retira su versión.

**Entrega.** Cinco familias de piezas nuevas, el tema del sistema como opción y tres productos actualizados.

| ID | Tarea | Prioridad | Impacto / esfuerzo | Depende de | Riesgo | Se acepta cuando |
|---|---|:-:|:-:|---|---|---|
| KDS-41 | Botón de peligro y botón solo con icono. | P1 | Alto / S | KDS-22 | Señalar el peligro solo con color. | KronIAM, KronRAG y KronDocs retiran el suyo. **En parte:** el botón de peligro está en la 0.2.0. |
| KDS-42 | Estructura de aplicación con navegación lateral, cajón móvil, enlace de salto y encabezado de página. | P1 | Alto / L | KDS-25, KDS-31 | Imponer un diseño único. Ofrecerla por partes. | Reemplaza la de dos productos, con teclado y retorno de foco probados. |
| KDS-43 | Texto y formularios. Escala de títulos, texto secundario, enlaces, etiquetas en una línea, área de texto, casilla alineada, texto solo para lector de pantalla, y ayuda y error de campo. | P1 | Alto / S | — | Cambiar títulos ya publicados. Empezar como clases opcionales. | KronIAM y KronRAG retiran sus reglas y el catálogo muestra un error bien asociado. **En parte:** la 0.2.0 trae texto secundario, error, casilla alineada, área de texto, etiqueta en una línea y texto para lector de pantalla. Faltan los títulos. |
| KDS-44 | Aviso temporal, estado vacío, indicador con cifra y pasos de un proceso. | P1 | Medio / M | KDS-31 | Avisos que desaparecen antes de leerse. | Dos productos los usan y el lector de pantalla los anuncia. |
| KDS-45 | Control segmentado para tema y modos. | P2 | Medio / S | KDS-31 | Confundirlo con pestañas. | Dos de KronIAM, KronDocs y KronPlan retiran el suyo. |
| KDS-46 | Seguir el tema del sistema como opción y atender las preferencias de más contraste y menos transparencia. | P1 | Alto / S | KDS-22 | Cambiar el tema a quien hoy no indica ninguno. | A-18 corregido al activar la opción. Sin ella, nada cambia. **En parte:** `data-theme="system"` está en la 0.2.0. Faltan más contraste y menos transparencia. |
| KDS-47 | Actualizar KronRAG, KronIAM y KronDocs, y borrar sus copias. | P0 | Alto / M | KDS-23, KDS-41 a KDS-46, autorización de cada titular | Un cambio visual que nadie revisó. Usar el [protocolo](ECOSYSTEM_VALIDATION.md#protocolo). | Las pruebas de los tres pasan y cada uno publica cuánto CSS propio eliminó. **En parte:** KronRAG y KronIAM tienen la 0.2.0 en `develop`, con sus pantallas [comparadas](ECOSYSTEM_VALIDATION.md#productos-actualizados). Faltan KronDocs y borrar las copias. |
| KDS-48 | Distinguir el elemento activo en oscuro cuando la marca es gris o no se indica. En la 0.2.0 su fondo casi iguala el de la página, y así se ve en KronRAG. | P1 | Alto / S | — | Los enlaces y las etiquetas de esas marcas también ganan contraste. Revisar KronRAG. | El fondo activo da 1,16:1 o más y su texto no contrasta menos que el de los inactivos. **Cumplido** en la 0.2.1: `tests/tokens.test.mjs`. Da 1,41:1, y el texto pasa de 5,82:1 a 12,63:1. |

**Cierre.** Quedan tres soluciones repetidas como máximo y tres productos publicaron el retiro de su versión.

## 0.5 · Interoperable

**Objetivo.** Que una marca, una herramienta o un framework se conecten sin modificar el núcleo.

**Entrega.** Tokens en DTCG, marcas como datos, copia verificada común y pruebas completas en seis tecnologías.

| ID | Tarea | Prioridad | Impacto / esfuerzo | Depende de | Riesgo | Se acepta cuando |
|---|---|:-:|:-:|---|---|---|
| KDS-51 | Guardar los tokens fuente en DTCG 2025.10, con su tipo. | P1 | Medio / M | KDS-29 | Cambiar un valor sin querer. | `kron.css` se genera idéntico byte a byte y una clave repetida detiene la compilación. |
| KDS-52 | Exportar tokens a Tailwind y Figma. | P2 | Medio / S | KDS-51 | Mantener salidas sin usuarios. KronShield usa Tailwind y sería el primero. Figma solo acepta dimensiones en px. | Cada salida tiene un consumidor real antes de publicarse. |
| KDS-53 | Marcas como datos. Color, tipografía opcional y logotipo, sin tocar el paquete. | P1 | Alto / M | KDS-22, KDS-51 | Aprobar una identidad sin su titular. | Queda registrada la aprobación de KronDocs, KronIAM y KronPlan, que ya usan la suya. KronRAG, KronMCP y KronLLM tienen la propia, con contraste en todos los estados. |
| KDS-54 | Publicar los adaptadores de React de KronDocs en un paquete aparte. | P3 | Medio / L | KDS-32, que KronShield u otro producto con React adopte KDS | Doble mantenimiento. | Dos productos los instalan y KronDocs borra sus copias. |
| KDS-55 | Un solo script de copia verificada, que también funcione sin Node. | P1 | Medio / S | KDS-27 | Romper el despliegue de un producto. | KronIAM, KronRAG y KronPlan usan el mismo archivo y comprueban la misma suma. |
| KDS-56 | Probar formularios y diálogos en seis tecnologías, con Svelte incluido. Empezar por Angular y Django, que usan cuatro productos. | P1 | Medio / M | KDS-25 | Suite lenta. | HTML, Django, Angular, React, Vue y Svelte pasan los mismos escenarios. |
| KDS-57 | Ofrecer el verificador como herramienta de KronMCP. | P3 | Por medir / S | KDS-34 | Mantener dos caminos distintos. | Un cliente sin acceso a archivos lo necesita y obtiene la misma respuesta que la línea de comandos. |

**Cierre.** Tres marcas nuevas funcionan sin cambios en el paquete, y dos productos usan una integración oficial en lugar de la suya.

## 0.6 · Un solo KDS

**Objetivo.** Extender KDS a los productos con sistema propio, de uno en uno y con autorización.

**Entrega.** Decisión sobre KronCode, un piloto en KronFlow, una interfaz nueva y una auditoría por versión.

| ID | Tarea | Prioridad | Impacto / esfuerzo | Depende de | Riesgo | Se acepta cuando |
|---|---|:-:|:-:|---|---|---|
| KDS-61 | Decidir el futuro del `static/kds` de KronCode, que puede converger o cambiar de nombre. | P1 | Alto / L | KDS-53, titular de KronCode | Romper un producto en uso. | Queda un solo sistema con ese nombre y se publica la tabla de equivalencias. |
| KDS-62 | Migrar una pantalla de KronFlow como piloto. | P1 | Alto / M | KDS-53, titular | Mezclar dos sistemas en una pantalla. | Se puede revertir en un paso y sus pruebas pasan. |
| KDS-63 | Construir con KDS la primera interfaz nueva, en KronMCP o KronLLM. | P1 | Alto / M | KDS-33, KDS-42 | Descubrir faltantes a mitad de camino. | Cumple el escenario de [interfaz nueva](ECOSYSTEM_VALIDATION.md#escenarios). |
| KDS-64 | Evaluar con sus titulares KronLearn y KronShield, y localizar KronAstro. | P2 | Medio / S | Acceso a los repositorios | — | Cada uno tiene su fila completa en la tabla del ecosistema. |
| KDS-65 | Auditar las pantallas de cada consumidor en cada versión. | P1 | Alto / S | KDS-34 | Informes que nadie atiende. | Cada problema grave tiene responsable y la tendencia es pública. |

**Cierre.** Seis productos usan el mismo KDS y ninguno mantiene otro sistema con ese nombre.

## 1.0 · Estable

**Objetivo.** Cumplir los doce [criterios de versión estable](QUALITY_GATES.md#versión-10).

**Entrega.** Versión 1.0, registro de accesibilidad manual, API congelada y sitio de documentación.

| ID | Tarea | Prioridad | Impacto / esfuerzo | Depende de | Riesgo | Se acepta cuando |
|---|---|:-:|:-:|---|---|---|
| KDS-101 | Revisión manual con lector de pantalla, zoom al 400 %, alto contraste y texto de derecha a izquierda. | P0 | Alto / L | Ciclo 0.4 | Requiere personas y equipos distintos. | Cada componente tiene registro con fecha, versión, herramienta y resultado. |
| KDS-102 | Congelar la API. Comparar clases, atributos, tokens y archivos con la última versión publicada. | P0 | Alto / M | KDS-31 | Congelar nombres malos. Revisarlos antes. | CI rechaza un retiro que no suba la versión mayor. |
| KDS-103 | Probar en WebView y navegadores móviles reales. | P1 | Medio / M | Ciclo 0.4 | — | Resultados publicados en VALIDATION.md. |
| KDS-104 | Sitio de documentación generado desde los contratos. | P1 | Alto / M | KDS-32 | Dos catálogos. El nuevo reemplaza al actual. | Cada componente muestra uso, estados, código y nivel de madurez. |
| KDS-105 | Publicar 1.0. | P0 | Alto / S | Todo lo anterior | — | Se cumplen los doce criterios y el titular lo autoriza. |

## Qué pasó con KDS-0 a KDS-12

El roadmap anterior dejaba casi todo como «abierto». Al revisar cada criterio con evidencia, ocho iniciativas ya lo cumplen. Una de ellas, KDS-6, lo hace sin lograr su propósito.

| Iniciativa | Estado comprobado | Qué sigue |
|---|---|---|
| KDS-0 · Auditoría | **Cerrada.** La reemplaza la auditoría del 29 de diciembre. | — |
| KDS-1 · Arquitectura | **Cerrada.** El HTML abre sin nada en ejecución. | KDS-31 |
| KDS-2 · Tokens | **Cerrada.** `npm test` rechaza ciclos y pares ilegibles. No cubre estados ni tipos. | KDS-22, KDS-51 |
| KDS-3 · Fundamentos | **Parcial.** Texto de derecha a izquierda y 320 px probados. El zoom al 400 % no. | KDS-101 |
| KDS-4 · Biblioteca | **Parcial.** axe revisa el catálogo completo, no cada pieza ni sus estados. Hay defectos abiertos. | KDS-21 a KDS-25, KDS-31 |
| KDS-5 · Plantillas | **Parcial.** Las 13 existen y tres tienen flujo probado. | KDS-42, KDS-104. Las triviales se reemplazan por patrones que use un producto. |
| KDS-6 · Skills | **Cumple lo escrito, no el propósito.** Las rutas son válidas, pero ningún cliente los activa. | KDS-33, KDS-36, KDS-37 |
| KDS-7 · Catálogo | **Cerrada.** Hay prueba por tema. El desfase que se temía sí ocurrió en la documentación. | KDS-31, KDS-32 |
| KDS-8 · Calidad | **Parcial.** Tres motores en CI. Falta Windows, estados, capturas en CI y revisión manual. | KDS-22, KDS-29, KDS-38, KDS-101 |
| KDS-9 · Integraciones | **Cerrada** para un botón en cinco tecnologías. | KDS-54 a KDS-56 |
| KDS-10 · Pilotos | **Cerrada.** La simulación de Flow y Code se revierte sin problemas. Desde entonces cuatro productos públicos usan KDS de verdad. | KDS-61, KDS-62 |
| KDS-11 · Distribución | **Cerrada.** Dos compilaciones y el paquete publicado coinciden. Falta procedencia. | KDS-26, KDS-27, KDS-33 |
| KDS-12 · Expansión | **Sin empezar.** Tres productos ya usan su marca, pero ninguna tiene aprobación registrada. | KDS-53, KDS-64 |

## Peticiones de otros productos

Dos productos con la misma necesidad convierten una petición en tarea. Las demás esperan aquí.

| Origen | Petición | Decisión |
|---|---|---|
| KronDocs FB-01 | Estado vacío y aviso temporal | KDS-44 |
| KronDocs FB-02, FB-03 | Botón de peligro, solo icono y sin subrayado | KDS-41 |
| KronDocs FB-08 | Iconos que hereden el color | KDS-41 |
| KronDocs FB-09 | Control segmentado | KDS-45 |
| KronDocs FB-07, FB-10 | Encabezado de página y estructura de aplicación | KDS-42 |
| KronDocs FB-11 | Más contraste y menos transparencia | KDS-46 |
| KronDocs FB-14 | Tabla adaptable y con orden | KDS-23. El orden de columnas espera a un segundo producto. |
| KronDocs FB-15 | Indicador con cifra | KDS-44 |
| KronDocs FB-20 | Adaptadores de React tipados | KDS-54, **en espera** de un segundo producto con React que adopte KDS. |
| KronDocs FB-21, FB-22, FB-24 | Documentación en npm, `latest` y guía de capas | KDS-26, KDS-32 |
| KronDocs FB-04 a FB-06, FB-12, FB-13, FB-16 a FB-19, FB-23 | Roles de IA, espacios, elevación, ayuda en React, menú, progreso, carga de archivos, conversación, prosa y fuentes de título | **En espera** de un segundo producto. KronDocs conserva su extensión. |
| KronRAG P-02, KronMCP P-04, KronLLM P-02 | Marca propia | KDS-53 |
| KronMCP T1-10 | Consola nueva | KDS-63 |
| KronLLM ADR-17 | Adoptar KDS. Señala que no hay gráficas. | KDS-63. Las gráficas esperan a un segundo producto. |
| KronForge 4.5 | Una sola fuente para los skills compartidos | KDS-36, KDS-37 |

## Cómo se mantiene

- Una tarea se cierra con un enlace a su prueba o medición. Sin evidencia sigue abierta.
- Ninguna tarea afirma que algo mejora sin una medición que cumpla la [regla de evidencia](QUALITY_GATES.md#niveles-de-madurez).
- Al cerrar un ciclo se actualizan la tabla de medidas, el CHANGELOG y [VALIDATION.md](VALIDATION.md).
- Lo que cambia otro repositorio, publica un paquete o modifica ajustes de GitHub necesita autorización previa.
- Un plan nuevo se agrega aquí. No se crean otros archivos de roadmap.
