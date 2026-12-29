# Arquitectura objetivo

Propuesta para las versiones 0.3 a 1.0. Nada de lo descrito aquí está aplicado. La arquitectura vigente está en [ARCHITECTURE.md](../ARCHITECTURE.md) y el orden de trabajo en el [roadmap](ROADMAP.md).

## Principios

1. **El núcleo sigue siendo HTML y CSS.** Funciona sin Node, sin framework y sin conexión.
2. **Una fuente, varias salidas.** Lo que hoy se escribe cuatro veces se escribe una y se genera el resto.
3. **Cada capa se puede quitar.** Sin adaptadores, sin agentes y sin herramientas, la hoja CSS sigue sirviendo.
4. **Una pieza entra cuando dos productos la necesitan.** Hasta entonces vive en el producto que la pidió.
5. **Una capacidad para agentes existe si una medición la respalda.** La regla está en [QUALITY_GATES.md](QUALITY_GATES.md#capacidades-para-agentes).

## Capas

```mermaid
flowchart TB
  T["Tokens y marcas"] --> C["Hojas CSS"]
  C --> K["Contratos por componente"]
  K --> D["Catálogo, tipos y llms.txt"]
  K --> S["Skill de consumo"]
  K --> V["Verificador kds check"]
  C --> I["Integraciones: HTML, Django, Angular, React, Vue, Svelte"]
  K -.-> A["Adaptadores opcionales en paquetes aparte"]
  V --> E["Evidencia: pruebas, mediciones y consumidores"]
```

| Capa | Qué contiene | De qué depende | Hoy |
|---|---|---|---|
| **1 · Fundamentos universales** | Tokens, marcas, hojas CSS, fuentes e iconos | De nada | Existe. Falta que los tokens fuente usen un formato que otras herramientas lean. |
| **2 · Contratos** | Un JSON por componente | Capa 1 | No existe. El CSS, el catálogo, la documentación y los skills repiten la información por separado. |
| **3 · Integraciones** | Guías y pruebas por tecnología. Copia verificada para proyectos sin Node. | Capa 1 | Un botón probado en cinco tecnologías. Tres productos escribieron su propio script de copia. |
| **4 · Adaptadores** | Paquetes opcionales, como React | Capas 1 y 2 | 16 adaptadores dentro de KronDocs. |
| **5 · Capacidades para agentes** | Skill de consumo, verificador y `llms.txt` | Capa 2 | 12 skills que no llegan al consumidor. |
| **6 · Evidencia** | Pruebas, mediciones y registro de consumidores | Todas | Pruebas del catálogo. Desde esta auditoría, también [mediciones](../evals/README.md). |

Una capa nunca depende de otra con número mayor. Una prueba lo comprueba revisando las importaciones.

## Contrato por componente

Es la pieza que sostiene lo demás. Describe lo público y nada más.

```json
{
  "name": "button",
  "class": "k-button",
  "since": "0.1.0",
  "maturity": "experimental",
  "elements": ["button", "a[href]"],
  "variants": { "data-variant": ["secondary", "quiet", "danger"] },
  "states": ["hover", "focus-visible", "active", "disabled", "aria-busy"],
  "tokens": ["--kron-button-bg", "--kron-button-text", "--kron-button-radius"],
  "accessibility": { "name": "Texto visible o aria-label", "keys": ["Enter", "Espacio"] },
  "avoid": "No uses un enlace para guardar.",
  "example": "<button type=\"button\" class=\"k-button\">Guardar</button>"
}
```

De ese archivo salen cinco cosas:

- **La prueba de estados.** Cruza `elements`, `states`, marcas y temas. Habría detectado A-01, porque el contrato declara que un enlace puede ser botón y que tiene estado al pasar el cursor.
- **La documentación.** COMPONENT_CATALOG.md, el catálogo visual y `llms.txt`.
- **El skill.** Su tabla de piezas se genera, así que nunca nombra una clase inexistente.
- **Las reglas del verificador.** Clases, variantes y tokens válidos.
- **La comparación entre versiones.** Retirar algo del contrato exige una versión mayor.

`npm test` falla si una clase del CSS no tiene contrato, o si un contrato nombra algo que el CSS no define.

## Cómo llega a un agente

```sh
npm install @blandskron/design-system
npx kds init        # copia el skill donde lo leen los clientes detectados
```

| Momento | Qué se carga | Tamaño |
|---|---|---|
| Siempre | Nombre y descripción del skill, con cuándo usarlo | 0,3 KB |
| Al trabajar en una interfaz | El skill completo, con piezas, reglas y errores frecuentes | 3,2 KB, medido en el prototipo |
| Si necesita detalle | El contrato de un componente | Menos de 1 KB como meta |
| Antes de terminar | La salida de `kds check` | Una línea si no hay problemas |

| Cliente | Carpeta que lee | Fuente |
|---|---|---|
| Claude Code | `.claude/skills` | [Documentación](https://code.claude.com/docs/en/skills) |
| Codex | `.agents/skills` | [Documentación](https://learn.chatgpt.com/docs/build-skills) |
| Gemini CLI | `.agents/skills` o `.gemini/skills` | [Documentación](https://geminicli.com/docs/cli/skills/) |
| Otros | `llms.txt` en el paquete y en el sitio | — |

`kds init` escribe solo esos archivos, muestra lo que hará y se puede deshacer. La lista de carpetas se comprueba con cada versión, porque los clientes la cambian.

**Autocorrección.** El agente escribe la página, ejecuta `kds check`, lee qué falla y dónde, corrige y repite. El verificador abre la página en ambos temas y a 360 px, pasa el cursor por los controles y revisa clases, tokens y colores fijos. No juzga el gusto ni el flujo de la tarea, y lo dice al terminar. En la medición la página ya llegó limpia a la primera revisión, así que falta demostrar que ayuda a corregir. Sí encontró defectos reales en [páginas públicas](ECOSYSTEM_VALIDATION.md#primera-auditoría-de-calidad).

**Agnara y KronMCP.** KDS no necesita un servidor MCP propio. Agnara permite definir una operación una vez y publicarla por Python, HTTP y MCP, y KronMCP ya funciona sobre ella. Si un cliente sin acceso a archivos necesita el verificador, se publica por ahí con la misma salida JSON.

**Descubrimiento en el ecosistema.** KronRegistry ya tiene una ficha de KDS. Basta con que enlace el paquete, el skill y los contratos.

## Tecnologías

| Tecnología | Hoy | Objetivo |
|---|---|---|
| HTML y CSS | Referencia | Igual |
| Django | Hoja estática. KronIAM tiene piezas de plantilla. | Guía y copia verificada comunes |
| React | Clases. KronDocs tiene sus adaptadores. KronShield usa React con su propio sistema. | Tipos generados. Paquete opcional cuando dos productos lo necesiten. |
| Angular | Clases, probadas con un botón. KronFlow y KronLearn lo usan con su propio sistema. | Formularios y diálogos probados |
| Vue | Clases, probadas con un botón | Los mismos escenarios que las demás |
| Svelte | Sin prueba | Los mismos escenarios que las demás |
| Tailwind | Lo usa KronShield, con tokens propios | Archivo opcional que expone los tokens como tema |
| Móvil y otras plataformas | Sin verificar | WebView antes de 1.0. Los tokens en DTCG dejan abierta la salida nativa, que se construirá cuando exista un producto nativo. |

## Proyectos existentes y nuevos

**Proyecto nuevo.** Hoja completa, raíz `.kron` en `<html>`, marca y tema. El skill trae ese inicio listo para copiar.

**Proyecto existente.** Raíz `.kron` en una sola pantalla, para que el resto no cambie. Un archivo puente traduce los tokens anteriores a los de KDS, como ya hace `kds-bridge.css` en KronDocs. Las capas de CSS dejan que el producto gane siempre. Para volver atrás se quita la raíz y la hoja.

**Marca externa.** Un archivo de datos con color, tipografía opcional y logotipo. KDS genera la hoja y comprueba el contraste en cada estado. No hace falta modificar ni publicar el paquete.

## Decisiones propuestas

Cada una pasará a ARCHITECTURE.md al aprobarse. Todas se pueden revertir antes de 1.0.

| Decisión | Por qué | Alternativa descartada | Se reconsidera si |
|---|---|---|---|
| **ADR 004 · Contrato JSON propio** | La misma información se mantiene en cuatro lugares y ya diverge. | Manifiestos de Storybook. Su esquema no es una API pública y exigen adoptar la herramienta. | Ese esquema se estabiliza. |
| **ADR 005 · Un skill de consumo, aparte de los de mantenimiento** | Con los 12 skills instalados fallaron 9 de 12 entregas, y ninguna con solo el paquete. Con un skill breve el costo bajó a la mitad. | Mejorar las doce descripciones. Mantendría doce archivos que apuntan a otros documentos. | La medición con dos modelos lo contradice. |
| **ADR 006 · Verificar la página abierta** | El defecto más grave no se ve en el código. | Un linter de clases. Es más rápido, pero no detecta contraste ni desborde. | La medición con dos modelos sigue sin mostrar correcciones. En ese caso quedaría solo para auditorías. |
| **ADR 007 · Adaptadores en paquetes aparte** | Precisa la ADR 002. El núcleo sigue sin adaptadores. Solo se publica uno cuando dos productos lo necesitan. | Incluirlos en el paquete principal. | KronShield u otro producto con React adopta KDS. |
| **ADR 008 · Tokens fuente en DTCG** | Abre Figma, Tailwind y plataformas nativas sin cambiar los nombres CSS. | Seguir con el formato propio, que ninguna herramienta lee. | La especificación cambia de forma incompatible. |
| **ADR 009 · Regla de los dos productos** | Evita piezas para un solo caso y explica cada incorporación. | Aceptar toda petición razonable. KronDocs ya envió 24. | Un único producto representa casi todo el uso. |
| **ADR 010 · `ui-ux-pro-max` fuera del repositorio** | Pesa 3,7 MB, no responde en español y recomienda otra identidad. KronForge planea una sola fuente. | Conservar la copia y actualizarla a mano. | Una medición muestra que mejora los resultados. |

## Lo que no se construirá todavía

| Idea | Qué haría falta |
|---|---|
| Servidor MCP propio | Un cliente sin acceso a archivos que lo necesite |
| SDK | Dos programas que repitan el mismo código para usar KDS |
| Generador de interfaces | Que el skill y el verificador no basten en la medición de la versión 0.3 |
| Juez visual automático en CI | Que su nota coincida con la de personas. La evidencia actual es débil. |
| Componentes web propios | Una necesidad de aislamiento que HTML y CSS no resuelvan |
| Tokens nativos para iOS y Android | Un producto nativo en el ecosistema |
