# Validación en el ecosistema Kron

Estado comprobado el 29 de diciembre de 2026, solo en lectura. Ningún producto se modifica sin autorización de su titular.

## Quién usa KDS

| Producto | Relación con KDS | Cómo lo obtiene | Qué añade por su cuenta |
|---|---|---|---|
| **KronDocs** | En uso, con React | npm, versión exacta 0.1.0-alpha.1 | 16 adaptadores de React, 30 hojas de extensión y 24 propuestas para KDS |
| **KronIAM** | En uso, con Django | Copia verificada con SHA-256 en `core/static/kds`, renovada por un script de Python | Piezas de plantilla y `core/static/kroniam/app.css` |
| **KronRAG** | En uso, con la marca Blandskron provisional | Copia verificada en `kronrag/console/vendor/kds`, renovada por otro script de Python | `kronrag/console/app.css` |
| **KronPlan** | Usa los tokens y la marca, con clases propias en Django | Copia verificada en `static/kds`, renovada por un script de Node | `static/css/style.css`, de 81 KB, y una tabla de los tokens en `docs/KDS.md` |
| **Dos proyectos privados** | Uno usa las clases y una marca externa escrita a mano. El otro usa solo los tokens. | Copia en el repositorio y npm | No se nombran porque este repositorio es público |
| **KronMCP** | Decidido en su ADR-13 | — | Falta su marca |
| **KronLLM** | Decidido en su ADR-17 | — | Falta su marca |
| **KronCode** | Otro sistema con el mismo nombre | `static/kds` propio | Clases sin prefijo, tokens `--kron-*` con otros nombres y verificador propio |
| **KronFlow** | Sistema propio en Angular | Tokens `--kf-*` | Todo |
| **KronLearn** | Sistema propio en Angular | Tokens `--kl-*` | Todo |
| **KronShield** | Sistema propio en React con Tailwind | Tokens propios en `frontend/src/tokens.css` | Todo |
| **KronRegistry** | Publica la ficha de KDS | — | La ficha no enlaza `llms.txt` y solo prueba la compatibilidad de un botón |
| **KronForge** | Comparte tres skills con KDS | — | Sus copias tienen otra versión |
| **Agnara** | Sin interfaz | — | KronMCP funciona sobre Agnara, así que puede publicar herramientas de KDS |
| **KronAstro** | No encontrado | No está en GitHub ni en este equipo | — |

## Lo que ya se escribió más de una vez

Es la mejor señal disponible sobre qué le falta al núcleo. KronIAM y KronRAG llegaron a escribir la misma regla para el botón de peligro.

| Solución repetida | KronIAM | KronRAG | KronDocs | KronPlan | Privado | Tarea |
|---|:-:|:-:|:-:|:-:|:-:|---|
| Escala de títulos | ● | ● | ● | ● | ● | KDS-43 |
| Texto secundario | ● | ● | ● | ● | ● | KDS-43 |
| Botón de peligro | ● | ● | ● | ● | | KDS-41 |
| Enlace para saltar al contenido | ● | ● | | ● | ● | KDS-42 |
| Estado vacío | ● | | ● | ● | ● | KDS-44 |
| Tabla desplazable que no parte palabras | ● | ● | ● | | ● | KDS-23 |
| Navegación lateral | ● | ● | ● | | ● | KDS-42 |
| Etiqueta en una sola línea | ● | ● | ● | | ● | KDS-43 |
| Casilla alineada con su texto | ● | ● | ● | | ● | KDS-43 |
| Área de texto | | ● | ● | ● | ● | KDS-43 |
| Copia versionada en el repositorio | ● | ● | | ● | ● | KDS-55 |
| Encabezado de página | | | ● | ● | ● | KDS-42 |
| Aviso temporal | | ● | ● | ● | | KDS-44 |
| Selector de tema | ● | | ● | ● | | KDS-45 |
| Indicador con cifra | | ● | ● | | ● | KDS-44 |
| Subrayado de enlaces | ● | ● | | | | KDS-43 |
| Texto solo para lector de pantalla | | | ● | ● | ● | KDS-43 |
| Pasos de un proceso | | ● | | | ● | KDS-44 |

**Regla.** Una pieza entra al núcleo cuando dos productos la necesitan. Lo que pide uno solo queda en su propia capa y se anota en el [roadmap](ROADMAP.md#peticiones-de-otros-productos).

## Escenarios

| Escenario | Producto propuesto | Qué se compara | Se acepta cuando |
|---|---|---|---|
| **Interfaz nueva** | Consola de KronMCP o KronLLM | Las mismas pantallas con y sin la propuesta, según el [banco de pruebas](../evals/README.md). Después, la consola real. | La primera entrega pasa el verificador, cumple el flujo pedido y necesita como máximo una ronda de correcciones humanas. |
| **Migración** | KronRAG y KronIAM primero. Luego una pantalla de KronFlow y las preferencias de KronCode. | Capturas, pruebas del producto y líneas de CSS propio antes y después. | Sus pruebas pasan, no hay diferencias visuales sin explicar y disminuye el CSS propio. |
| **Adaptación de marca** | KronRAG, KronMCP y KronLLM | Contraste de cada par y cada estado en ambos temas. | El titular aprueba la marca por escrito y ningún texto baja de 4,5:1 en ningún estado. |
| **Optimización de componentes** | Botón y tabla de KronDocs | Su extensión frente a la versión de KDS. | KronDocs borra su versión sin perder funciones ni pruebas. |
| **Auditoría de calidad** | Todos los que usan KDS | Problemas detectados por pantalla en cada versión. | Ninguna pantalla empeora y cada problema grave tiene responsable. |

## Primera auditoría de calidad

El prototipo del verificador revisó siete páginas públicas el 29 de diciembre de 2026, sin modificarlas.

| Página | Problemas | Detalle |
|---|--:|---|
| Portada de KronRAG | 2 | Al pasar el cursor, «Empezar» queda en 1,13:1 en claro, casi invisible, y en 2,55:1 en oscuro. |
| Portada de KronIAM | 2 | «Instalar con Docker» queda en 2,94:1 en claro y en 2,67:1 en oscuro. |
| Portada de KDS | 3 | «Explorar catálogo» queda en 2,91:1 en ambos temas. No sigue el tema del sistema. |
| Ejemplos de KDS | 2 | No sigue el tema del sistema. Los colores fijos que señala son parte de una demostración. |
| Catálogo de KDS | 1 | No sigue el tema del sistema. |
| Plantillas de KDS | 1 | No sigue el tema del sistema. |
| Portada de KronPlan | 1 | Un fondo negro fijo en el marco de una imagen, sin efecto en el texto. |

El mismo defecto de KDS, A-01, afectaba al botón principal de tres portadas. La 0.2.0 lo corrige en el núcleo, y KronIAM y KronRAG lo reciben al renovar su copia. KDS ya sigue el tema del sistema en sus cuatro páginas.

El verificador también señaló dos cosas que no eran errores, los colores fijos de la demostración y de KronPlan. Por eso KDS-34 exige medir los avisos falsos antes de publicarlo.

## Protocolo

1. El titular del producto autoriza el alcance y la rama.
2. Se mide antes. Se guardan las capturas, las pruebas del producto, los bytes de CSS propio y la salida del verificador.
3. Se cambia una sola cosa por rama.
4. Se mide después con los mismos comandos.
5. Se registra el resultado aquí, también cuando no mejora.
6. La reversión consiste en volver a fijar la versión anterior. Se prueba antes de fusionar.

## Compatibilidad antes de publicar

KronIAM, KronRAG y KronPlan tienen páginas públicas que se abren sin servidor. Antes de publicar una versión, `node evals/consumers.mjs` las abre con su copia actual y con la hoja candidata, y compara las capturas.

Resultado de la 0.2.0, a 1280 y 360 px en ambos temas:

| Página | Diferencia en reposo | Con el cursor sobre el botón principal |
|---|--:|---|
| KronIAM | 0 % | Cambia solo el texto del botón, que ahora se lee |
| KronRAG | 0 % | Cambia solo el texto del botón, que ahora se lee |
| KronPlan | 0 % | No usa ese botón |

Resultado de la 0.2.1, con KronIAM y KronRAG ya en la 0.2.0:

| Página | Claro | Oscuro |
|---|--:|---|
| KronIAM | 0 % | 0 % |
| KronRAG | 0 % | Entre 0,18 y 0,65 %. Los enlaces, antes en gris, se leen mejor. |
| KronPlan | 0 % | 0 % |

Son las portadas. Las pantallas internas de cada producto se revisan al actualizar su copia, en KDS-47.

## Productos actualizados

El 29 de diciembre de 2026 dos productos pasaron de la 0.1 a la 0.2.0, con un PR a `develop` cada uno. Se compararon sus pantallas internas en móvil y escritorio, en claro y oscuro.

| Producto | Pantallas | Qué cambió |
|---|--:|---|
| [KronIAM](https://github.com/Blandskron/KronIAM/pull/15) | 37 | 11 pantallas. En 9, el color de las etiquetas de estado. En 2, el alto del área de texto. |
| [KronRAG](https://github.com/Blandskron/KronRAG/pull/36) | 25 | 34 de 100 capturas, solo por las etiquetas de estado. |

Ninguna pantalla se desborda y el botón principal ya se lee al pasar el cursor.

La 0.2.1 todavía no está en ninguno. Con ella cambian en KronRAG los menús, las pestañas y los enlaces en oscuro, sin mover nada de sitio. Su contraste mínimo sube de 5,82:1 a 7,70:1.
