# Criterios de calidad

## En cada cambio

| Control | Comando o regla |
|---|---|
| Compilación y tokens | `npm test`. Repetir la compilación limpia debe dar los mismos archivos. |
| Contratos | `npm test`. Cada clase y opción del CSS figura en `components/contracts.mjs`, y lo generado se guarda en el mismo cambio. |
| Estilo y marcado | `npm run lint` |
| Integraciones | `npm run fixtures` |
| Navegadores | `npm run browser` en Chromium, Firefox y WebKit |
| Dependencias | `npm audit` sin vulnerabilidades, versiones fijadas y licencias revisadas |
| Contenido del paquete | `npm pack --dry-run` |
| Peso | CSS completo de 40 KiB comprimido como máximo. Ningún JavaScript obligatorio. |
| Defectos conocidos | `node evals/defects.mjs` no muestra un defecto que ya estaba corregido. |
| Consumidores | `node evals/consumers.mjs` antes de publicar. Cada diferencia queda explicada en el CHANGELOG. |
| Páginas públicas | Lighthouse con rendimiento de 95 o más, y 100 en accesibilidad, buenas prácticas y SEO |

Se bloquea una regresión visual sin justificar o la pérdida de navegación. Las capturas se comparan por motor en el mismo sistema operativo. Antes de afirmar compatibilidad se completa el protocolo de [ACCESSIBILITY.md](ACCESSIBILITY.md) y la prueba en WebView. Las traducciones y el zoom se revisan a mano.

## Niveles de madurez

Cada componente y cada capacidad declara su nivel. Subir de nivel exige un enlace a la evidencia. Si la evidencia deja de cumplirse, baja.

### Componentes, patrones y marcas

| Nivel | Qué promete | Qué exige |
|---|---|---|
| **Experimental** | Se puede probar. Puede cambiar en cualquier versión. | Contrato con ejemplo. axe sin infracciones en ambos temas. Uso completo con teclado. Sin desborde a 320 px. |
| **Validada** | Se puede usar en un producto. Un cambio incompatible se avisa con una versión de antelación. | Lo anterior y contraste suficiente en cada estado, marca y tema. Tres motores. Captura de referencia comparada en CI. Dos productos la usan sin parchearla. |
| **Lista para producción** | No se rompe sin una versión mayor. | Lo anterior y revisión manual registrada. Una versión menor completa sin defectos P0 o P1. Migración y reversión documentadas y probadas. |

Hoy todo es experimental. Los estados ya se prueban en las 10 marcas. Falta comparar capturas en CI y que dos productos usen cada pieza sin parchearla.

### Capacidades para agentes

Incluye skills, comandos, instrucciones y servidores.

| Nivel | Qué exige |
|---|---|
| **Experimental** | El modelo la recibe en al menos un cliente. Se comprueba capturando la petición, no mirando si el archivo existe. Se conoce su tamaño. |
| **Validada** | Tres tareas, dos modelos y 30 ejecuciones por condición. El intervalo de 95 % muestra que mejora la calidad, o que ahorra costo o trabajo sin que la calidad pueda bajar más de 5 puntos. |
| **Lista para producción** | Lo anterior y carga comprobada en tres clientes. Un producto real la usa. La medición se repite con cada generación de modelos. |

La exigencia de tareas, modelos y ejecuciones es la misma que propone KronForge en su ADR-0013. Permite comparar resultados entre productos. Una capacidad que no alcanza el segundo nivel en dos mediciones seguidas se rediseña o se retira.

## Versión 1.0

KDS se declara estable cuando cumple los doce criterios. Hoy cumple dos y uno está por confirmar.

| # | Criterio | Cómo se comprueba | Hoy |
|:-:|---|---|:-:|
| 1 | Sin defectos P0 ni P1 abiertos durante dos versiones menores seguidas. | Incidencias y `evals/defects.mjs --strict` | No |
| 2 | Cada componente cumple contraste y axe en todos sus estados, marcas y temas, en tres motores. | `npm run browser` | No |
| 3 | Revisión manual con lector de pantalla, zoom al 400 % y alto contraste. | Registro por componente | No |
| 4 | Capturas de cada componente comparadas en CI. | `npm run browser` en Linux | No |
| 5 | Toda clase, atributo y token público figura en un contrato y se compara con la versión anterior. | `npm test` | No |
| 6 | Tres productos la usan sin parchear componentes de KDS. | [Tabla del ecosistema](ECOSYSTEM_VALIDATION.md) | No |
| 7 | Migración y reversión probadas en un producto real. | Registro del piloto | No |
| 8 | Publicación desde CI con procedencia y compilación reproducible. | `npm audit signatures` y comparación de sumas | No |
| 9 | La guía para agentes alcanza el nivel «Validada». | [Banco de pruebas](../evals/README.md) | No |
| 10 | CSS dentro del presupuesto y sin JavaScript obligatorio. | `npm test` | Sí, 4,2 KB |
| 11 | Dependencias sin vulnerabilidades y licencias registradas. | `npm audit` y [avisos](../THIRD_PARTY_NOTICES.md) | Sí |
| 12 | Páginas públicas en los valores exigidos por Lighthouse. | [Última medición](VALIDATION.md#última-medición-lighthouse) | Por confirmar |

La publicación requiere además la autorización del titular. Las reglas de versiones y retiro están en [GOVERNANCE.md](GOVERNANCE.md).
