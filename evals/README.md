# Mediciones

Aquí se comprueba con datos si KronDesignSystem ayuda a construir mejores interfaces, y cuánto cuesta. Nada de esta carpeta se publica en npm.

| Pregunta | Comando | Costo |
|---|---|---|
| ¿Siguen abiertos los defectos de la [auditoría](../docs/AUDIT.md)? | `node evals/defects.mjs` | Gratis, unos segundos |
| ¿Qué cambia en los productos que ya usan KDS? | `node evals/consumers.mjs <página.html>...` | Gratis, unos segundos por página |
| ¿Qué guía recibe Claude Code al arrancar? | `node evals/client-context.mjs` | Gratis, un servidor local responde en lugar del modelo |
| ¿Es fiable el evaluador? | `node evals/agentic/selftest.mjs` | Gratis, unos 20 segundos |
| ¿Entrega mejores páginas un agente con KDS? | `node evals/agentic/run.mjs` | Consume tu cuenta de Claude |
| ¿Se activa cada skill cuando debe? | `node evals/agentic/activation.mjs` | Consume tu cuenta de Claude |

## Resultados del 29 de diciembre de 2026

Claude Haiku 5.5 resolvió tres tareas, cuatro veces en cada condición. Son 72 páginas y US$1,61. Es una señal y no una prueba, porque faltan un segundo modelo y más repeticiones para [afirmar una mejora](#cuándo-se-puede-decir-que-algo-mejora).

- **KDS da consistencia.** Dos pantallas distintas comparten entre el 69 y el 78 % de sus valores visuales con KDS, y el 39 % sin él.
- **No sube la calidad medida de cada página.** Sin KDS el puntaje ya es de 99,6 %.
- **La 0.1 encarecía el trabajo.** Con solo el paquete, cada entrega costaba 50 % más que sin KDS y tardaba 35 % más. El agente abría los archivos del paquete unas siete veces, porque ningún documento lista las clases.
- **Con la 0.2.0 cada entrega cuesta 46 % menos que con la 0.1.** Pasa de 3,1 a 1,7 centavos de dólar y de 150 a 96 segundos, con un tercio del CSS escrito a mano. Las 12 entregas quedaron sin fallos.
- **El prototipo de esa guía ahorraba lo mismo, pero fallaba.** 3 de sus 4 formularios mostraron una casilla donde se pidió un interruptor. La 0.2.0 dibuja el interruptor.
- **Los 12 skills empeoran el resultado.** 9 de 12 entregas tuvieron algún fallo, frente a ninguna con solo el paquete.
- **El verificador no provocó ninguna corrección.** Las 12 páginas estaban limpias en su primera revisión. Por eso no se incluyó en la 0.2.0.

| | Sin KDS | KDS 0.1 | KDS 0.1 y 12 skills | Prototipo | Prototipo sin verificador | KDS 0.2.0 |
|---|--:|--:|--:|--:|--:|--:|
| Entregas sin ningún fallo | 11 de 12 | 12 de 12 | 3 de 12 | 9 de 12 | 8 de 12 | 12 de 12 |
| Puntaje medio | 99,6 % | 100,0 % | 95,1 % | 98,7 % | 98,2 % | 100,0 % |
| Parecido entre pantallas distintas | 39 % | 71 % | 69 % | 70 % | 69 % | 78 % |
| Costo por entrega | US$0,021 | US$0,031 | US$0,032 | US$0,016 | US$0,018 | US$0,017 |
| Tiempo por entrega | 111 s | 150 s | 151 s | 90 s | 96 s | 96 s |
| Turnos | 12,6 | 17,3 | 21,7 | 13,5 | 14,6 | 13,9 |
| Tokens de entrada | 313 mil | 626 mil | 786 mil | 331 mil | 352 mil | 316 mil |
| CSS escrito a mano | 3,9 KB | 2,5 KB | 2,3 KB | 0,9 KB | 1,2 KB | 0,8 KB |
| Colores fijos | 26,8 | 0 | 0 | 0 | 0 | 0 |
| Consultas a los archivos del paquete | — | 6,8 | 7,3 | 4,2 | 3,7 | 5,2 |

### Diferencias

Entre paréntesis, el intervalo de 95 %. Si incluye el cero, la diferencia puede ser azar.

| Comparación | Puntaje | Costo, centavos de dólar | Segundos | CSS a mano, bytes |
|---|--:|--:|--:|--:|
| KDS 0.1 frente a sin KDS | +0,4 (0,0 a +1,3) | +1,0 (+0,7 a +1,4) | +39 (+27 a +51) | −1.342 (−1.537 a −1.144) |
| Añadir los 12 skills a la 0.1 | −4,9 (−6,2 a −4,0) | +0,1 (−0,3 a +0,6) | +1 (−13 a +16) | −210 (−588 a +113) |
| Prototipo frente a KDS 0.1 | −1,3 (−1,8 a −0,4) | −1,4 (−1,9 a −1,0) | −60 (−73 a −47) | −1.662 (−1.908 a −1.410) |
| Prototipo frente a sin KDS | −0,9 (−1,8 a +0,4) | −0,4 (−0,7 a −0,1) | −21 (−33 a −9) | −3.004 (−3.243 a −2.760) |
| Añadir el verificador al prototipo | +0,4 (0,0 a +1,3) | −0,1 (−0,5 a +0,3) | −7 (−21 a +7) | −326 (−607 a −45) |
| KDS 0.2.0 frente a KDS 0.1 | 0,0 (0,0 a 0,0) | −1,4 (−1,8 a −1,1) | −54 (−65 a −41) | −1.711 (−1.872 a −1.549) |
| KDS 0.2.0 frente a sin KDS | +0,4 (0,0 a +1,3) | −0,4 (−0,6 a −0,1) | −15 (−26 a −3) | −3.053 (−3.194 a −2.899) |

### Por qué fallaron

La 0.2.0 corrigió estas cuatro causas y ninguna de sus 12 entregas repitió el fallo.

| Fallo | Dónde | Causa | Tarea |
|---|---|---|---|
| La página se ensancha en el celular | 3 de 4 tablas con los 12 skills y 1 sin KDS | El nombre oculto de cada botón de la fila se sale del contenedor desplazable. La 0.1 no ofrecía ese contenedor ni una clase para texto oculto. | KDS-23, KDS-43 |
| Palabras partidas en el celular | 3 de 4 tablas con los 12 skills | `.kron` permite cortar palabras en cualquier punto, y las columnas se encogían hasta partirlas. | KDS-23 |
| Texto poco legible en oscuro | 4 de 4 migraciones con los 12 skills | Usan `--kron-tertiary` sobre una tarjeta. | KDS-21 |
| Una casilla en lugar de un interruptor | 7 de 8 formularios con el prototipo y 1 de 4 con los 12 skills | `.k-check` no distinguía el interruptor, y el prototipo mandaba usarla. | KDS-24 |

Con los 12 skills, el agente encontró AGENTS.md en las 12 entregas y leyó `kron-design-system` en 11. De los otros once skills solo abrió dos, `frontend-integration` y `accessibility-wcag`. Leyó más y decidió peor. La guía le dice qué debe tener cada componente, pero no con qué clase lograrlo. En la prueba de activación, [ocho de los doce](../docs/AGENT_CAPABILITIES.md#los-doce-skills) no se abrieron nunca.

Con el evaluador original, sin la comprobación del interruptor, el prototipo tenía 12 de 12 entregas sin fallos. Ese [resumen](results/2026-12-29/agentic-claude-haiku-5-5.evaluador-original.json) se conserva junto a los [datos completos](results/2026-12-29/agentic-claude-haiku-5-5.json).

Antes de los resultados hubo una [ronda exploratoria](results/2026-12-29/exploratoria-claude-haiku-5-5.jsonl) de 15 ejecuciones para afinar el banco. No se usa para concluir nada.

## Cómo funciona el banco de pruebas

El mismo agente recibe la misma tarea en condiciones que solo difieren en lo que KDS le ofrece. Trabaja en una carpeta nueva, sin tu configuración personal. Al terminar, un evaluador abre la página en un navegador y la prueba. El evaluador no sabe qué condición la produjo ni si usa KDS.

### Condiciones

| Condición | Qué encuentra el agente |
|---|---|
| `sin-kds` | Un proyecto vacío |
| `kds-actual` | El paquete 0.1.0-alpha.1 tal como está en npm |
| `kds-actual-skills` | Lo anterior, más los 12 skills, AGENTS.md y los documentos, copiados donde Claude Code los lee. Es el mejor caso de la 0.1. |
| `kds-propuesta` | El prototipo de la auditoría. Los defectos corregidos con parches, un solo skill y un verificador. |
| `kds-propuesta-sin-check` | Lo mismo sin el verificador, para saber si este aporta |
| `kds-nueva` | El código de esta carpeta, empaquetado como para npm y con la guía instalada por su propio comando. El 29 de diciembre era la 0.2.0. |

Salvo en `sin-kds`, la petición añade una frase que pide usar el sistema. Los permisos son idénticos en todas.

El prototipo se conserva en [agentic/propuesta](agentic/propuesta/SKILL.md) para poder repetir la comparación. La 0.2.0 publicó su guía, ya corregida, en [skills](../skills/kron-design-system/SKILL.md).

### Tareas

| Tarea | Escenario | Qué exige además de lo común |
|---|---|---|
| Formulario | Interfaz nueva | Errores junto a cada campo, foco en el primero, confirmación anunciada y restablecer |
| Tabla | Datos densos y acción irreversible | Filtro con anuncio, estado vacío, confirmación en un diálogo y retorno del foco |
| Migración | Pantalla heredada | Mismo comportamiento con ratón y teclado, sin tocar el archivo compartido |

### Qué comprueba

- **13 comprobaciones comunes.** Que la página exista. Infracciones de axe en claro y oscuro, también con errores o diálogos abiertos. Tema del sistema. Foco visible. Contraste al pasar el cursor. Desborde y palabras partidas a 360 px. Errores y peticiones externas.
- **6 o 7 propias de cada tarea.** Se usan los controles como lo haría una persona.
- **Consistencia.** Qué proporción de colores, tamaños, espacios, radios y alturas comparten dos pantallas distintas.
- **Costo.** Dólares, segundos, turnos y tokens.
- **Mantenibilidad.** CSS escrito a mano, colores fijos y nombres de KDS inexistentes.
- **Uso de la guía.** Qué skills se abrieron, qué documentos se leyeron y qué respondió el verificador en cada pasada.

### Por qué se puede confiar en el evaluador

`selftest.mjs` lo prueba sin ningún modelo. Exige tres cosas:

1. Acepta dos soluciones correctas escritas de forma distinta para cada tarea.
2. Detecta un defecto sembrado por cada comprobación propia.
3. Cada comprobación común falla al menos una vez. Ninguna sobra.

Si el evaluador cambia, las entregas guardadas se vuelven a evaluar sin gastar.

## Repetir la medición

Necesitas Node 24, los navegadores de Playwright y `claude` con la sesión iniciada.

```sh
npm ci && npm run build
node evals/agentic/selftest.mjs
node evals/agentic/run.mjs --runs 10 --budget 5 --out evals/results/2027-01-15
```

| Opción | Para qué sirve | Si no la indicas |
|---|---|---|
| `--model` | Modelo que se mide | `claude-haiku-5-5` |
| `--runs` | Repeticiones por tarea y condición. Con `0` solo reevalúa. | 1 |
| `--budget` | Tope de gasto en dólares, con lo ya registrado incluido | 1 |
| `--max-usage` | Se detiene al llegar a esta parte del plan | 0,85 |
| `--cases`, `--arms` | Limita las tareas o las condiciones | Todas |
| `--package`, `--guides` | Versión de npm y commit de la guía que se miden | Los de esta auditoría |

Si se interrumpe, repite la misma orden y continúa donde quedó. Las páginas, capturas y conversaciones completas quedan en `evals/.work`, fuera de git.

## Cuándo se puede decir que algo mejora

Una mejora se afirma cuando se cumplen las tres condiciones que propone KronForge en su ADR-0013:

1. Al menos tres tareas y dos modelos.
2. Al menos 30 ejecuciones por condición.
3. El intervalo de 95 % de la diferencia queda por encima de cero.

Para afirmar que algo ahorra costo o trabajo, el intervalo debe quedar por debajo de cero. Además, la calidad no puede bajar más de 5 puntos.

Con menos datos, el resultado es una señal para decidir qué investigar. No sirve para anunciar una mejora.

## Revisión visual

El puntaje no mide el gusto. Para puntuarlo sin saber qué condición hizo cada página:

```sh
node evals/agentic/sheet.mjs --run 1
```

Genera una hoja con las capturas en orden aleatorio. Las condiciones se muestran al terminar. Conviene que la completen dos personas por separado.

## Límites

- **Un modelo y pocas repeticiones.** Los resultados del 29 de diciembre son de Claude Haiku 5.5, con cuatro ejecuciones por tarea y condición. No alcanzan para afirmar una mejora según la regla anterior.
- **Tareas fáciles para el modelo.** Casi todas las entregas se acercan al puntaje máximo, así que el puntaje distingue poco. KDS-35 añade dos tareas más exigentes.
- **Tareas propias.** Las escribió quien hizo la auditoría y son de una sola pantalla.
- **Tareas conocidas.** La 0.2.0 se midió con las mismas tareas que mostraron los defectos. Confirma que se corrigieron, y no dice cómo le irá con tareas nuevas.
- **Dos ajustes posteriores.** Después de medir la 0.2.0 cambiaron dos reglas de su hoja, la alineación de los campos de una fila y la tabla sin contenedor. Las 12 entregas se volvieron a evaluar con la hoja final y siguen sin fallos.
- **Ventaja del verificador.** Comparte criterios con el evaluador, como el contraste al pasar el cursor o el desborde. Un buen puntaje con él indica que cumplió esos criterios, no que la página sea mejor en todo.
- **Un ajuste al prototipo.** Se corrigió una vez después de la ronda exploratoria. Por eso esa ronda se guarda aparte y no entra en los resultados.
- **Un ajuste al evaluador.** La comprobación del interruptor se añadió después de ver las capturas. Perjudica al prototipo. Los resultados del evaluador original se conservan en la misma carpeta.
- **Puntos ciegos.** El contraste no se calcula sobre degradados ni imágenes. El foco se compara con capturas y podría señalar por error un indicador que sí se ve.

El diseño adapta el banco de pruebas de KronForge, del mismo titular.
