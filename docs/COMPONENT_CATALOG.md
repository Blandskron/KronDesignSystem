# Componentes

<!-- Generado por npm run build desde components/contracts.mjs. No lo edites a mano. -->

Cada pieza es HTML nativo con una clase `k-*`, dentro de una raíz `.kron`. Se pueden probar en el [catálogo](https://blandskron.github.io/KronDesignSystem/showcase/). Todas son [experimentales](QUALITY_GATES.md#niveles-de-madurez).

| Necesitas | Marcado |
|---|---|
| [Raíz](#raíz) | `class="kron"` en `html` o `body`, una sola vez |
| [Botón](#botón) | `button.k-button` · `data-variant="secondary"`, `"quiet"` o `"danger"` · espera: `aria-busy="true"` |
| [Campo de formulario](#campo-de-formulario) | `label.k-field` que envuelve texto e `input`, `select` o `textarea` con `.k-input` · error: `aria-invalid="true"` y `aria-describedby="id"` hacia `<span class="k-error" id="id">` |
| [Casilla, opción e interruptor](#casilla-opción-e-interruptor) | `label.k-choice` con `input.k-check` de tipo `checkbox` o `radio` · interruptor: el mismo `checkbox` con `role="switch"` |
| [Etiqueta de estado](#etiqueta-de-estado) | `.k-badge`, con `data-status="success"`, `"warning"`, `"error"` o `"info"` |
| [Mensaje](#mensaje) | `.k-alert`, con `data-status="success"`, `"warning"` o `"error"` |
| [Tabla](#tabla) | `<div class="k-scroll" tabindex="0" role="region" aria-label="…"><table class="k-table">` con `caption` y `th scope` |
| [Diálogo](#diálogo) | `dialog.k-dialog` con `aria-labelledby`, abierto con `showModal()` |
| [Navegación](#navegación) | `nav.k-nav` con nombre y `aria-current="page"` en el enlace actual |
| [Tarjeta](#tarjeta) | `article.k-card` o `section.k-card` |
| [Barra de herramientas](#barra-de-herramientas) | `header.k-toolbar`, con el título a un lado y las acciones al otro |
| [Disposición](#disposición) | página: `main.k-container` · apilar: `.k-stack` · fila: `.k-row` · rejilla: `.k-grid` · navegación lateral: `.k-shell` |
| [Texto de apoyo](#texto-de-apoyo) | secundario: `.k-muted` · solo para lector de pantalla: `.k-sr-only` · primer enlace de la página: `a.k-skip` |
| [Carga](#carga) | `<p role="status"><span class="k-spinner"></span> Cargando…</p>` · hueco: `.k-skeleton` con `aria-hidden="true"` |
| [Avatar, icono y separador](#avatar-icono-y-separador) | `span.k-avatar` con iniciales · `img.k-icon` · `hr.k-divider` |
| [Pestañas](#pestañas) | `data-k-tabs` con un `nav.k-nav` de enlaces a los `id` de sus secciones, y `interactions.js` |
| [Ayuda contextual](#ayuda-contextual) | `data-k-tip` con un enlace o botón descrito por un `role="tooltip"`, y `interactions.js` |
| [Paleta de comandos](#paleta-de-comandos) | `data-k-commands` con un buscador, enlaces y un `output`, y `interactions.js` |

## Raíz

```html
<html lang="es" class="kron" data-theme="system" data-brand="kronflow">
```

**Opciones.** `data-theme`: `light`, `dark`, `system` · `data-density`: `compact`, `default`, `comfortable` · `data-brand`: `krondesignsystem`, `kronflow`, `kroncode`, `krondocs`, `kronshield`, `kronlearn`, `kronplan`, `kronforge`, `kroniam`, `blandskron`

No anides una raíz dentro de otra. La interior pierde la marca.

## Botón

```html
<button type="button" class="k-button">Guardar</button>
<button type="button" class="k-button" data-variant="secondary">Cancelar</button>
<button type="button" class="k-button" data-variant="quiet">Más opciones</button>
<button type="button" class="k-button" data-variant="danger">Eliminar</button>
<button type="button" class="k-button" aria-busy="true">Guardando…</button>
<button type="button" class="k-button" aria-pressed="true">Fijado</button>
<a class="k-button" href="#guia">Ver guía</a>
```

**Opciones.** `data-variant`: `secondary`, `quiet`, `danger` · `aria-busy`: `true` · `aria-pressed`: `true` · `disabled`

**Comportamiento.** Enter y Espacio lo activan. `disabled` impide la acción. `aria-busy` muestra un indicador y no bloquea el botón, así que añade `disabled` si no debe repetirse.

**Evita.** Usar un enlace para guardar. Señalar el peligro solo con el color, sin nombrar lo que se elimina.

**Tokens.** `--kron-button-bg`, `--kron-button-text`, `--kron-button-radius`, `--kron-error`

## Campo de formulario

```html
<label class="k-field">Nombre
  <input class="k-input" name="nombre" autocomplete="name">
</label>
<label class="k-field">Correo
  <input class="k-input" type="email" name="correo" aria-invalid="true" aria-describedby="correo-error">
  <span class="k-error" id="correo-error">Escribe un correo como ana@ejemplo.cl</span>
</label>
<label class="k-field">Comentario
  <textarea class="k-input" name="comentario"></textarea>
</label>
```

**Opciones.** `aria-invalid`: `true` · `disabled`

**Comportamiento.** Tab avanza. `input` avisa al editar y `change` al confirmar. Al enviar con errores, lleva el foco al primer campo inválido y conserva lo escrito.

**Evita.** Sustituir la etiqueta por `placeholder`.

**Tokens.** `--kron-field-gap`, `--kron-field-border`, `--kron-error`

## Casilla, opción e interruptor

```html
<label class="k-choice"><input class="k-check" type="checkbox" checked> Recordarme</label>
<label class="k-choice"><input class="k-check" type="radio" name="formato"> CSS</label>
<label class="k-choice"><input class="k-check" type="checkbox" role="switch" checked> Avisos por correo</label>
```

**Opciones.** `role`: `switch` · `disabled`

**Comportamiento.** Espacio alterna y las flechas recorren las opciones con el mismo `name`. Usa casilla si el cambio se aplica al enviar, e interruptor si se aplica al momento.

**Evita.** Imitar controles con `div`.

**Tokens.** `--kron-control`, `--kron-brand-foreground`

## Etiqueta de estado

```html
<span class="k-badge">Diseño</span>
<span class="k-badge" data-status="success">Aprobado</span>
<span class="k-badge" data-status="warning">Por vencer</span>
<span class="k-badge" data-status="error">Vencido</span>
<span class="k-badge" data-status="info">En revisión</span>
```

**Opciones.** `data-status`: `success`, `warning`, `error`, `info`

**Comportamiento.** Es texto y no recibe el foco. Cada estado tiene su propio fondo.

**Evita.** Expresar el estado solo con el color.

**Tokens.** `--kron-brand-subtle`, `--kron-success-subtle`, `--kron-warning-subtle`, `--kron-error-subtle`, `--kron-info-subtle`

## Mensaje

```html
<p class="k-alert" data-status="success">Los cambios se guardaron.</p>
<p class="k-alert" data-status="warning">Hay cambios sin guardar.</p>
<p class="k-alert" data-status="error">No se pudo guardar. Revisa la conexión y vuelve a intentarlo.</p>
```

**Opciones.** `data-status`: `success`, `warning`, `error`, `info`

**Comportamiento.** Para un resultado usa `role="status"` en un elemento que exista desde el principio. `role="alert"` es solo para urgencias.

**Evita.** Ocultar la solución en una ayuda contextual.

**Tokens.** `--kron-info`, `--kron-success`, `--kron-warning`, `--kron-error`

## Tabla

```html
<div class="k-scroll" tabindex="0" role="region" aria-label="Documentos">
  <table class="k-table">
    <caption>Documentos</caption>
    <thead><tr><th scope="col">Nombre</th><th scope="col">Estado</th></tr></thead>
    <tbody><tr><td>Manual de procedimientos</td><td><span class="k-badge" data-status="success">Vigente</span></td></tr></tbody>
  </table>
</div>
```

**Comportamiento.** Con `.k-scroll` las palabras quedan enteras y la tabla se desplaza dentro de su contenedor. Sin él, en pantallas angostas las palabras largas se parten para no ensanchar la página.

**Evita.** Añadir `role="grid"` sin gestionar las flechas.

**Tokens.** `--kron-surface`, `--kron-divider`

## Diálogo

```html
<dialog class="k-dialog" aria-labelledby="borrar-titulo">
  <h2 id="borrar-titulo">Eliminar «Manual»</h2>
  <p>No se puede deshacer.</p>
  <form method="dialog" class="k-row">
    <button class="k-button" data-variant="secondary" value="no">Cancelar</button>
    <button class="k-button" data-variant="danger" value="si">Eliminar</button>
  </form>
</dialog>
```

**Comportamiento.** Escape emite `cancel` y cerrar emite `close`. El foco vuelve a quien lo abrió. Si ese elemento ya no existe, llévalo a un lugar estable.

**Evita.** Abrirlo solo con el atributo `open`, que no lo hace modal.

**Tokens.** `--kron-raised`, `--kron-control`

## Navegación

```html
<nav class="k-nav" aria-label="Principal">
  <a href="#inicio" aria-current="page">Inicio</a>
  <a href="#equipos">Equipos</a>
</nav>
```

**Opciones.** `aria-current`: `page`, `location`

**Comportamiento.** Tab cambia de enlace y Enter navega. Sirve también para rutas y paginación, con un nombre distinto en cada una.

**Evita.** Marcar varios enlaces como actuales.

**Tokens.** `--kron-brand-selected`, `--kron-secondary`

## Tarjeta

```html
<article class="k-card k-stack">
  <h3>Recursos compartidos</h3>
  <p class="k-muted">Actualizado hoy</p>
  <a href="#guia">Ver guía</a>
</article>
```

**Comportamiento.** No recibe el foco. Lo recibe su acción.

**Evita.** Convertir la tarjeta entera en un enlace que contiene otros.

**Tokens.** `--kron-divider`, `--kron-radius`

## Barra de herramientas

```html
<header class="k-toolbar">
  <strong>Mi espacio</strong>
  <button type="button" class="k-button">Crear</button>
</header>
```

**Comportamiento.** Tab recorre las acciones.

**Evita.** Usar `role="toolbar"` sin navegación por flechas.

**Tokens.** `--kron-space-4`, `--kron-divider`

## Disposición

```html
<main class="k-container k-stack">
  <div class="k-row"><strong>Fila</strong><span>que salta de línea</span></div>
  <div class="k-grid"><section class="k-card">Una</section><section class="k-card">Dos</section></div>
</main>
```

**Comportamiento.** `.k-shell` tiene dos hijos, navegación y contenido, y los pone uno sobre otro por debajo de 48rem. La rejilla decide sola cuántas columnas caben.

**Evita.** Fijar anchos en píxeles.

**Tokens.** `--kron-space-3`, `--kron-space-4`, `--kron-space-6`

## Texto de apoyo

```html
<a class="k-skip" href="#contenido">Saltar al contenido</a>
<p class="k-muted">Última copia hace dos horas</p>
<button type="button" class="k-button" data-variant="quiet">Editar <span class="k-sr-only">Manual de procedimientos</span></button>
```

**Comportamiento.** `.k-skip` aparece al recibir el foco.

**Evita.** Esconder con `.k-sr-only` algo que también necesita quien ve la pantalla.

**Tokens.** `--kron-secondary`, `--kron-small`

## Carga

```html
<p role="status"><span class="k-spinner"></span> Cargando documentos…</p>
<span class="k-skeleton" aria-hidden="true"></span>
```

**Comportamiento.** Actualiza el texto sin mover el foco. La animación se detiene con movimiento reducido.

**Evita.** Una espera sin mensaje.

**Tokens.** `--kron-surface`

## Avatar, icono y separador

```html
<span class="k-avatar">AF</span>
<hr class="k-divider">
```

**Comportamiento.** Los iconos están en `dist/assets`. En `img.k-icon`, el atributo `alt` dice qué significa y queda vacío si solo decora.

**Evita.** Poner un icono negro dentro de un botón principal.

**Tokens.** `--kron-brand-subtle`, `--kron-divider`, `--kron-icon`

## Pestañas

```html
<div data-k-tabs>
  <nav class="k-nav" aria-label="Recursos"><a href="#css">CSS</a><a href="#json">JSON</a></nav>
  <section id="css">Estilos para la web</section>
  <section id="json">Tokens para otras plataformas</section>
</div>
```

**Opciones.** `aria-selected`: `true`

**Comportamiento.** Flechas, Inicio, Fin y Espacio. Sin script quedan los enlaces y todas las secciones a la vista.

**Evita.** Repetir un `id`.

**Tokens.** `--kron-brand-selected`

Necesita `interactions.js`, que también atiende el contenido agregado después de cargar la página.

## Ayuda contextual

```html
<span data-k-tip>
  <a href="#paleta" aria-describedby="ayuda-paleta">Ver paleta</a>
  <span id="ayuda-paleta" role="tooltip">Consulta los valores de cada tema</span>
</span>
```

**Comportamiento.** El foco o el puntero la muestran. Escape la oculta.

**Evita.** Incluir controles dentro de la ayuda.

**Tokens.** `--kron-brand-foreground`

Necesita `interactions.js`, que también atiende el contenido agregado después de cargar la página.

## Paleta de comandos

```html
<div data-k-commands class="k-stack">
  <label class="k-field">Buscar acción <input class="k-input" type="search"></label>
  <a href="#tokens">Ver tokens</a>
  <a href="#instalar">Instalar</a>
  <output aria-label="Coincidencias"></output>
</div>
```

**Comportamiento.** Escribir filtra y anuncia cuántas quedan. Tab y Enter activan una.

**Evita.** Interpolar HTML escrito por el usuario.

**Tokens.** `--kron-field-border`

Necesita `interactions.js`, que también atiende el contenido agregado después de cargar la página.
