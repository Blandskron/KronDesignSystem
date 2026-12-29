# Cambios

## 0.2.1 · 2026-12-29

Corrige el tema oscuro de las marcas grises. No cambia clases ni nombres de tokens. Con esta versión KDS queda en pausa y solo recibe correcciones y seguridad.

### Corregido

- **Tema oscuro sin marca o con una marca gris.** El elemento activo de un menú o de unas pestañas ya se distingue. Antes su fondo casi igualaba el de la página, y su texto era más tenue que el de los demás. También ganan contraste los enlaces, las etiquetas sin estado, los avatares y el botón `quiet`. Afecta a KronDesignSystem, a BLANDSKRON y a quien no indica `data-brand`. En claro, y en las otras ocho marcas, nada cambia.

## 0.2.0 · 2026-12-29

Corrige los defectos de la primera alfa e incluye una guía para agentes. No retira clases ni tokens.

### Corregido

- **Botones con forma de enlace.** El texto de `a.k-button` era casi ilegible al pasar el cursor, con un contraste de hasta 1,10:1. Ahora supera 4,5:1 en las 10 marcas y ambos temas.
- **Texto terciario.** Alcanza 4,5:1 sobre los cuatro fondos. Antes solo lo lograba sobre `bg`.
- **Tablas.** Con el contenedor `.k-scroll` las palabras quedan enteras y la página no se ensancha. Sin él, la tabla se comporta como en la 0.1.
- **Botón ocupado.** `aria-busy="true"` muestra un indicador.
- **Interruptor.** `role="switch"` se dibuja como interruptor. Antes era idéntico a una casilla.
- **Etiquetas de estado.** Cada estado tiene su propio fondo.
- **Campos en una misma fila.** Un campo con error ya no estira a los demás.
- **`interactions.js`.** Atiende el contenido que un framework agrega después de cargar la página. Se puede importar en el servidor sin errores.

### Agregado

- `data-theme="system"`, que sigue la preferencia del dispositivo sin JavaScript.
- `data-variant="danger"` para acciones destructivas, y `data-status="info"`.
- Clases `.k-scroll`, `.k-choice`, `.k-error`, `.k-muted`, `.k-sr-only` y `.k-skip`. Al menos dos productos habían escrito cada una por su cuenta.
- Tokens `success-subtle`, `warning-subtle`, `error-subtle` e `info-subtle`.
- `npx @blandskron/design-system skill`, que copia una guía breve para Claude Code, Codex y Gemini CLI.
- `contracts.json`, `llms.txt` y la documentación de uso dentro del paquete.

### Cambia a la vista

- `.k-badge` no salta de línea.
- `textarea.k-input` ocupa el ancho disponible y mide al menos dos veces la altura de un control.
- Los hijos de `.k-stack` ya no pueden ensancharlo.
- Si dibujabas tu propio interruptor sobre `.k-check[role="switch"]`, retira tu regla o anula su `::before`.

### Distribución

- La etiqueta `latest` de npm recibe solo versiones sin sufijo.

## Investigación · 2026-12-29

- Auditoría integral, investigación comparativa, arquitectura objetivo y evaluación de capacidades para agentes.
- Banco de pruebas en `evals/` para medir defectos, contexto y resultados de agentes.
- Un solo roadmap. Reemplaza los ciclos 0 a 12 y reúne las peticiones de otros productos.
- Niveles de madurez y criterios de versión estable.

## 0.1.0-alpha.1 · 2026-12-12

Núcleo CSS aislado, registro de diez marcas experimentales, catálogo estático, ejemplos y skills.
