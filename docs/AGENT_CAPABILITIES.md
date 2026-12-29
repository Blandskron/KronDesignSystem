# Capacidades para agentes

Inventario y evaluación de cada skill, instrucción y herramienta que KDS ofrece a los agentes, al 29 de diciembre de 2026. Los datos salen del [banco de pruebas](../evals/README.md) y se pueden repetir.

## Conclusión

**Los doce skills del repositorio no se justifican.** Ante peticiones naturales, el agente solo abre cuatro. Con los doce instalados fallaron 9 de 12 entregas, y ninguna con solo el paquete. Sus descripciones no dicen cuándo usarlos y sus documentos no dan la solución concreta.

**Un skill breve sí cambia el resultado.** El prototipo nombraba la clase de cada pieza, se activó siempre y redujo el costo a la mitad, pero también enseñaba los defectos de KDS. La 0.2.0 los corrige y lo incluye en el paquete. Sus 12 entregas quedaron sin fallos y cada una costó 46 % menos que con la 0.1.

**El verificador sirve para auditar.** Encontró defectos reales en tres portadas públicas. En la medición con agentes no provocó ninguna corrección, así que su lugar en ese flujo está por demostrar y la 0.2.0 no lo incluye.

Son datos de un solo modelo. Orientan qué construir y no permiten anunciar una mejora.

## Los doce skills

Cada uno ocupa entre 342 y 456 bytes y remite a un documento. Juntos añaden 779 bytes a cada conversación cuando están instalados. La columna «Se activó» cuenta cuántas veces el agente abrió el skill ante una petición natural de su tema, sin nombrarlo.

| Skill | Qué debería resolver | Skill + documento | Se activó | Qué ocurre al usarlo | Decisión |
|---|---|--:|:-:|---|---|
| `kron-design-system` | Empezar una pantalla con KDS | 0,7 KB | 2 de 3 | Llevaba a un documento que solo enumera otros. | **Reescrito** en la 0.2.0. Remite a la guía que viaja en el paquete. |
| `frontend-integration` | Conectar KDS a un proyecto | 0,9 KB | 1 de 3, y 2 como archivo | El contenido es correcto y útil para empaquetadores y Django. | **Unir** al de consumo. Su contenido ya está en INTEGRATION.md. |
| `interaction-design` | Definir estados, foco y cancelación | 3,8 KB | 0 de 3 | Su documento es el más completo, pero describe estados sin decir con qué clase o atributo se logran. | **Unir** al contrato de cada componente, que existe desde la 0.2.0 |
| `accessibility-wcag` | Revisar accesibilidad | 0,9 KB | 0 de 3 | Pide comprobar con lector de pantalla, algo que un agente no puede hacer. | **Pasar** lo automático al verificador y dejar el protocolo para personas |
| `responsive-design` | Comprobar 320 y 1440 px | 1,1 KB | 0 de 3 | La indicación se puede comprobar con una herramienta y no necesita texto. | **Pasar** al verificador |
| `motion-design` | Animar sin excluir | 1,1 KB | 0 de 3 | Dos reglas útiles. Comparte documento con otros dos skills. | **Unir** al de mantenimiento |
| `ui-ux-pro-max` | Mejorar jerarquía y usabilidad | 1,2 KB y 3,7 MB en disco | 0 de 3 | La orden escrita en el skill busca siempre `navigation`, sea cual sea la pregunta. | **Sacar** del repositorio |
| `atomic-design` | Crear un componente | 0,7 KB | 0 de 3 | La clasificación importa menos que el contrato y la prueba, que no describe. | **Unir** al de mantenimiento |
| `design-tokens` | Cambiar escalas y alias | 1,2 KB | 3 de 3 | Es el más preciso. Indica archivos, orden y comprobación. | **Unir** al de mantenimiento, casi sin cambios |
| `kron-branding` | Registrar una marca | 1,1 KB | 3 de 3 | Funciona para un color. Remite a la auditoría para confirmar la identidad. | **Conservar** y ampliar con KDS-53 |
| `visual-quality-assurance` | Detectar cambios visuales | 1,0 KB | 0 de 3 | Ejecuta `npm run browser`, que solo compara capturas en Windows. | **Unir** al de mantenimiento cuando exista KDS-38 |
| `design-system-governance` | Decidir cómo cambia la API | 0,9 KB | 0 de 3 | Las reglas son claras. Nada impide incumplirlas. | **Unir** al de mantenimiento y comprobarlo en CI |

Cada petición se hizo tres veces a Claude Haiku 5.5 sobre una copia del repositorio con los doce skills instalados, y se observaron sus seis primeros turnos. El agente abrió el skill esperado en 11 de 36 casos. Ocho no se abrieron nunca. Dos peticiones ajenas al diseño, repetidas tres veces, no abrieron ninguno. Las peticiones y respuestas están en los [datos](../evals/results/2026-12-29/activation-claude-haiku-5-5.json).

La especificación de Agent Skills pide que la descripción diga qué hace el skill y cuándo usarlo. Las doce dicen solo lo primero, por ejemplo «Definir estados en KronDesignSystem». Es la causa más probable, aunque esta prueba no la aísla.

**Resultado propuesto.** Tres skills. `kron-design-system` para quien usa KDS, y viaja en el paquete. `kds-maintenance` y `kron-branding` para quien lo mantiene, y se quedan en el repositorio. Ninguna regla se pierde, porque cada una tiene destino en la tabla.

## Instrucciones y herramientas

| Capacidad | Para qué sirve | Costo | Qué se comprobó | Decisión |
|---|---|---|---|---|
| **AGENTS.md** | Reglas del repositorio para cualquier agente | 1,0 KB por conversación | Codex y Gemini CLI lo leen según su documentación. El Claude Code instalado aquí, 2.1.220, no lo lee. Desde la 2.1.277 sí, cuando no hay un CLAUDE.md. | **Conservar y acortar.** El índice de skills sobra, porque cada cliente ya los lista. Añadir un CLAUDE.md que lo importe. |
| **SKILLS_GUIDE.md** | Explicar cómo instalar los skills | Solo si se abre | Pedía apuntar el cargador a `.agents/skills`. Claude Code no ofrece esa opción. | **Reemplazado** en la 0.2.0 por `npx @blandskron/design-system skill` |
| **Buscador de `ui-ux-pro-max`** | Consultar guías de experiencia de usuario | 1,4 KB y 2,2 s por consulta | En inglés responde. «Tabla de datos accesible» devuelve 0 resultados. Con `--design-system` recomienda una fuente externa y otra paleta. | **Sacar** del repositorio y fijar su versión desde KronForge |
| **COMPONENT_CATALOG.md** | Contratos de los componentes | 13 KB, solo si se abre | No nombraba ninguna clase. | **Generado** desde los contratos en la 0.2.0, con las 27 clases y un ejemplo de cada pieza |
| **Ficha en KronRegistry** | Descubrir KDS desde otros productos | Fuera del repositorio | No enlaza `llms.txt` y declara los 12 skills. | **Actualizar** al publicar 0.3 |
| **`llms.txt` y `contracts.json`** | Que otros clientes y programas sepan qué ofrece KDS | 5 KB y 15 KB, solo si se abren | Se generan desde los contratos. Su efecto en agentes no se midió. | **Incluidos** en la 0.2.0 |
| **Prompts, CLI y servidor MCP** | — | — | No existen. | Solo el verificador está justificado por ahora. La [arquitectura objetivo](TARGET_ARCHITECTURE.md#lo-que-no-se-construirá-todavía) explica el resto. |

Los nombres `kron-design-system`, `kron-branding` y `ui-ux-pro-max` también existen en KronForge y KronCode con otro contenido. Un agente con dos de esos proyectos abiertos puede recibir instrucciones distintas con el mismo nombre. Lo resuelven KDS-36, KDS-37 y KDS-61.

## Flujos medidos

Entregas sin ningún fallo y costo medio de cada una, en centavos de dólar. Cada casilla resume cuatro ejecuciones de Claude Haiku 5.5. El detalle y los intervalos están en las [mediciones](../evals/README.md#resultados-del-29-de-diciembre-de-2026).

| Flujo | Sin KDS | KDS 0.1 | KDS 0.1 y 12 skills | Prototipo | KDS 0.2.0 |
|---|--:|--:|--:|--:|--:|
| Interfaz nueva, un formulario | 4 de 4 · 1,3 ¢ | 4 de 4 · 2,2 ¢ | 3 de 4 · 3,1 ¢ | 1 de 4 · 1,4 ¢ | 4 de 4 · 1,2 ¢ |
| Datos densos, tabla con borrado | 3 de 4 · 3,4 ¢ | 4 de 4 · 4,4 ¢ | 0 de 4 · 4,1 ¢ | 4 de 4 · 1,6 ¢ | 4 de 4 · 2,0 ¢ |
| Migración de una pantalla heredada | 4 de 4 · 1,5 ¢ | 4 de 4 · 2,6 ¢ | 0 de 4 · 2,4 ¢ | 4 de 4 · 1,9 ¢ | 4 de 4 · 1,8 ¢ |

La 0.2.0 cuesta menos que la 0.1 en los tres flujos y no falló en ninguno. Frente a trabajar sin KDS ahorra en el formulario y la tabla, y gasta algo más en la migración. El prototipo fallaba solo en el interruptor. Los 12 skills no mejoraron ningún flujo.

**Recuperación ante errores.** Las 72 ejecuciones terminaron con una página. Cuando la primera llamada al verificador falló por la carpeta, el agente la corrigió solo en los cinco casos y gastó un turno más. Los permisos rechazaron 4,7 órdenes por entrega con los 12 skills, 2,8 con solo el paquete, 0,8 con el prototipo y 1,2 con la 0.2.0.

La adaptación de marca y la optimización de componentes no se midieron con agentes. La auditoría de calidad se probó con el verificador sobre [siete páginas públicas](ECOSYSTEM_VALIDATION.md#primera-auditoría-de-calidad).

## Prototipo evaluado

Son las tres piezas de `evals/agentic/propuesta`. Las dos primeras llegaron a la 0.2.0, ya corregidas. El verificador sigue siendo un prototipo.

| Pieza | Qué aporta | Costo | Qué se midió | Decisión |
|---|---|---|---|---|
| **Skill de consumo** | Un inicio listo para copiar, la clase de cada pieza y los errores frecuentes | 3,2 KB al usarlo y 0,3 KB por conversación | Se activó en las 24 entregas del prototipo y en las 12 de la 0.2.0. | **Publicado** en la 0.2.0, con el interruptor corregido y sin el verificador |
| **Hoja corregida** | Arregla A-01, A-03 y A-05. Agrega botón de peligro, error de campo, texto secundario y contenedor de tabla. | 1 KB más de CSS | Ninguna de sus 8 tablas desbordó ni partió palabras. | **En el núcleo** desde la 0.2.0 |
| **Verificador** | Abre la página en claro, oscuro y a 360 px, y dice qué falla y dónde | Una o dos llamadas por entrega | No provocó ninguna corrección. En 5 de 12 entregas la primera llamada falló porque el agente estaba en otra carpeta. En cambio, encontró defectos reales en tres portadas públicas y sirvió de diagnóstico en una migración. | **Construir** en KDS-34 para auditorías. KDS-35 decide si sigue en el flujo del agente. |

## Lo que no se midió

- **Correcciones humanas.** Ninguna persona intervino. La proporción de entregas con algún defecto indica cuántas habrían necesitado una.
- **Otros clientes.** Codex y Gemini CLI se evaluaron por su documentación. KDS-33 exige comprobarlo ejecutándolos.
- **Flujos de mantenimiento.** Crear un componente, cambiar tokens o publicar una versión no se midieron, solo si su skill se activa.
- **Proyectos grandes.** Las tareas son de una pantalla. KDS-35 añade una que extiende un proyecto existente.
