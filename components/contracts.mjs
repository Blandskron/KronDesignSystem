// Fuente única de lo que KDS ofrece. De aquí salen docs/COMPONENT_CATALOG.md, dist/contracts.json y dist/llms.txt.
// npm test falla si una clase o una opción existe en el CSS y no aquí, o al revés.
export const root = {
  classes: ["kron"],
  options: {
    "data-theme": ["light", "dark", "system"],
    "data-density": ["compact", "default", "comfortable"],
  },
};

const STATUS = ["success", "warning", "error", "info"];

export default [
  {
    id: "boton",
    name: "Botón",
    classes: ["k-button"],
    guide: '`button.k-button` · `data-variant="secondary"`, `"quiet"` o `"danger"` · espera: `aria-busy="true"`',
    options: {
      "data-variant": ["secondary", "quiet", "danger"],
      "aria-busy": ["true"],
      "aria-pressed": ["true"],
      disabled: [],
    },
    html: `<button type="button" class="k-button">Guardar</button>
<button type="button" class="k-button" data-variant="secondary">Cancelar</button>
<button type="button" class="k-button" data-variant="quiet">Más opciones</button>
<button type="button" class="k-button" data-variant="danger">Eliminar</button>
<button type="button" class="k-button" aria-busy="true">Guardando…</button>
<button type="button" class="k-button" aria-pressed="true">Fijado</button>
<a class="k-button" href="#guia">Ver guía</a>`,
    behavior:
      "Enter y Espacio lo activan. `disabled` impide la acción. `aria-busy` muestra un indicador y no bloquea el botón, así que añade `disabled` si no debe repetirse.",
    avoid: "Usar un enlace para guardar. Señalar el peligro solo con el color, sin nombrar lo que se elimina.",
    tokens: ["button-bg", "button-text", "button-radius", "error"],
  },
  {
    id: "campo",
    name: "Campo de formulario",
    classes: ["k-field", "k-input", "k-error"],
    guide:
      '`label.k-field` que envuelve texto e `input`, `select` o `textarea` con `.k-input` · error: `aria-invalid="true"` y `aria-describedby="id"` hacia `<span class="k-error" id="id">`',
    options: { "aria-invalid": ["true"], disabled: [] },
    html: `<label class="k-field">Nombre
  <input class="k-input" name="nombre" autocomplete="name">
</label>
<label class="k-field">Correo
  <input class="k-input" type="email" name="correo" aria-invalid="true" aria-describedby="correo-error">
  <span class="k-error" id="correo-error">Escribe un correo como ana@ejemplo.cl</span>
</label>
<label class="k-field">Comentario
  <textarea class="k-input" name="comentario"></textarea>
</label>`,
    behavior:
      "Tab avanza. `input` avisa al editar y `change` al confirmar. Al enviar con errores, lleva el foco al primer campo inválido y conserva lo escrito.",
    avoid: "Sustituir la etiqueta por `placeholder`.",
    tokens: ["field-gap", "field-border", "error"],
  },
  {
    id: "eleccion",
    name: "Casilla, opción e interruptor",
    classes: ["k-choice", "k-check"],
    guide:
      '`label.k-choice` con `input.k-check` de tipo `checkbox` o `radio` · interruptor: el mismo `checkbox` con `role="switch"`',
    options: { role: ["switch"], disabled: [] },
    html: `<label class="k-choice"><input class="k-check" type="checkbox" checked> Recordarme</label>
<label class="k-choice"><input class="k-check" type="radio" name="formato"> CSS</label>
<label class="k-choice"><input class="k-check" type="checkbox" role="switch" checked> Avisos por correo</label>`,
    behavior:
      "Espacio alterna y las flechas recorren las opciones con el mismo `name`. Usa casilla si el cambio se aplica al enviar, e interruptor si se aplica al momento.",
    avoid: "Imitar controles con `div`.",
    tokens: ["control", "brand-foreground"],
  },
  {
    id: "etiqueta",
    name: "Etiqueta de estado",
    classes: ["k-badge"],
    guide: '`.k-badge`, con `data-status="success"`, `"warning"`, `"error"` o `"info"`',
    options: { "data-status": STATUS },
    html: `<span class="k-badge">Diseño</span>
<span class="k-badge" data-status="success">Aprobado</span>
<span class="k-badge" data-status="warning">Por vencer</span>
<span class="k-badge" data-status="error">Vencido</span>
<span class="k-badge" data-status="info">En revisión</span>`,
    behavior: "Es texto y no recibe el foco. Cada estado tiene su propio fondo.",
    avoid: "Expresar el estado solo con el color.",
    tokens: ["brand-subtle", "success-subtle", "warning-subtle", "error-subtle", "info-subtle"],
  },
  {
    id: "mensaje",
    name: "Mensaje",
    classes: ["k-alert"],
    guide: '`.k-alert`, con `data-status="success"`, `"warning"` o `"error"`',
    options: { "data-status": STATUS },
    html: `<p class="k-alert" data-status="success">Los cambios se guardaron.</p>
<p class="k-alert" data-status="warning">Hay cambios sin guardar.</p>
<p class="k-alert" data-status="error">No se pudo guardar. Revisa la conexión y vuelve a intentarlo.</p>`,
    behavior:
      'Para un resultado usa `role="status"` en un elemento que exista desde el principio. `role="alert"` es solo para urgencias.',
    avoid: "Ocultar la solución en una ayuda contextual.",
    tokens: ["info", "success", "warning", "error"],
  },
  {
    id: "tabla",
    name: "Tabla",
    classes: ["k-table", "k-scroll"],
    guide:
      '`<div class="k-scroll" tabindex="0" role="region" aria-label="…"><table class="k-table">` con `caption` y `th scope`',
    options: {},
    html: `<div class="k-scroll" tabindex="0" role="region" aria-label="Documentos">
  <table class="k-table">
    <caption>Documentos</caption>
    <thead><tr><th scope="col">Nombre</th><th scope="col">Estado</th></tr></thead>
    <tbody><tr><td>Manual de procedimientos</td><td><span class="k-badge" data-status="success">Vigente</span></td></tr></tbody>
  </table>
</div>`,
    behavior:
      "Con `.k-scroll` las palabras quedan enteras y la tabla se desplaza dentro de su contenedor. Sin él, en pantallas angostas las palabras largas se parten para no ensanchar la página.",
    avoid: 'Añadir `role="grid"` sin gestionar las flechas.',
    tokens: ["surface", "divider"],
  },
  {
    id: "dialogo",
    name: "Diálogo",
    classes: ["k-dialog"],
    guide: "`dialog.k-dialog` con `aria-labelledby`, abierto con `showModal()`",
    options: {},
    html: `<dialog class="k-dialog" aria-labelledby="borrar-titulo">
  <h2 id="borrar-titulo">Eliminar «Manual»</h2>
  <p>No se puede deshacer.</p>
  <form method="dialog" class="k-row">
    <button class="k-button" data-variant="secondary" value="no">Cancelar</button>
    <button class="k-button" data-variant="danger" value="si">Eliminar</button>
  </form>
</dialog>`,
    behavior:
      "Escape emite `cancel` y cerrar emite `close`. El foco vuelve a quien lo abrió. Si ese elemento ya no existe, llévalo a un lugar estable.",
    avoid: "Abrirlo solo con el atributo `open`, que no lo hace modal.",
    tokens: ["raised", "control"],
  },
  {
    id: "navegacion",
    name: "Navegación",
    classes: ["k-nav"],
    guide: '`nav.k-nav` con nombre y `aria-current="page"` en el enlace actual',
    options: { "aria-current": ["page", "location"] },
    html: `<nav class="k-nav" aria-label="Principal">
  <a href="#inicio" aria-current="page">Inicio</a>
  <a href="#equipos">Equipos</a>
</nav>`,
    behavior:
      "Tab cambia de enlace y Enter navega. Sirve también para rutas y paginación, con un nombre distinto en cada una.",
    avoid: "Marcar varios enlaces como actuales.",
    tokens: ["brand-selected", "secondary"],
  },
  {
    id: "tarjeta",
    name: "Tarjeta",
    classes: ["k-card"],
    guide: "`article.k-card` o `section.k-card`",
    options: {},
    html: `<article class="k-card k-stack">
  <h3>Recursos compartidos</h3>
  <p class="k-muted">Actualizado hoy</p>
  <a href="#guia">Ver guía</a>
</article>`,
    behavior: "No recibe el foco. Lo recibe su acción.",
    avoid: "Convertir la tarjeta entera en un enlace que contiene otros.",
    tokens: ["divider", "radius"],
  },
  {
    id: "barra",
    name: "Barra de herramientas",
    classes: ["k-toolbar"],
    guide: "`header.k-toolbar`, con el título a un lado y las acciones al otro",
    options: {},
    html: `<header class="k-toolbar">
  <strong>Mi espacio</strong>
  <button type="button" class="k-button">Crear</button>
</header>`,
    behavior: "Tab recorre las acciones.",
    avoid: 'Usar `role="toolbar"` sin navegación por flechas.',
    tokens: ["space-4", "divider"],
  },
  {
    id: "disposicion",
    name: "Disposición",
    classes: ["k-container", "k-stack", "k-row", "k-grid", "k-shell"],
    guide: "página: `main.k-container` · apilar: `.k-stack` · fila: `.k-row` · rejilla: `.k-grid` · navegación lateral: `.k-shell`",
    options: {},
    html: `<main class="k-container k-stack">
  <div class="k-row"><strong>Fila</strong><span>que salta de línea</span></div>
  <div class="k-grid"><section class="k-card">Una</section><section class="k-card">Dos</section></div>
</main>`,
    behavior:
      "`.k-shell` tiene dos hijos, navegación y contenido, y los pone uno sobre otro por debajo de 48rem. La rejilla decide sola cuántas columnas caben.",
    avoid: "Fijar anchos en píxeles.",
    tokens: ["space-3", "space-4", "space-6"],
  },
  {
    id: "texto",
    name: "Texto de apoyo",
    classes: ["k-muted", "k-sr-only", "k-skip"],
    guide: "secundario: `.k-muted` · solo para lector de pantalla: `.k-sr-only` · primer enlace de la página: `a.k-skip`",
    options: {},
    html: `<a class="k-skip" href="#contenido">Saltar al contenido</a>
<p class="k-muted">Última copia hace dos horas</p>
<button type="button" class="k-button" data-variant="quiet">Editar <span class="k-sr-only">Manual de procedimientos</span></button>`,
    behavior: "`.k-skip` aparece al recibir el foco.",
    avoid: "Esconder con `.k-sr-only` algo que también necesita quien ve la pantalla.",
    tokens: ["secondary", "small"],
  },
  {
    id: "carga",
    name: "Carga",
    classes: ["k-spinner", "k-skeleton"],
    guide: '`<p role="status"><span class="k-spinner"></span> Cargando…</p>` · hueco: `.k-skeleton` con `aria-hidden="true"`',
    options: {},
    html: `<p role="status"><span class="k-spinner"></span> Cargando documentos…</p>
<span class="k-skeleton" aria-hidden="true"></span>`,
    behavior: "Actualiza el texto sin mover el foco. La animación se detiene con movimiento reducido.",
    avoid: "Una espera sin mensaje.",
    tokens: ["surface"],
  },
  {
    id: "identidad",
    name: "Avatar, icono y separador",
    classes: ["k-avatar", "k-icon", "k-divider"],
    guide: '`span.k-avatar` con iniciales · `img.k-icon` · `hr.k-divider`',
    options: {},
    html: `<span class="k-avatar">AF</span>
<hr class="k-divider">`,
    behavior:
      'Los iconos están en `dist/assets`. En `img.k-icon`, el atributo `alt` dice qué significa y queda vacío si solo decora.',
    avoid: "Poner un icono negro dentro de un botón principal.",
    tokens: ["brand-subtle", "divider", "icon"],
  },
  {
    id: "pestanas",
    name: "Pestañas",
    classes: [],
    script: true,
    guide: "`data-k-tabs` con un `nav.k-nav` de enlaces a los `id` de sus secciones, y `interactions.js`",
    options: { "aria-selected": ["true"] },
    html: `<div data-k-tabs>
  <nav class="k-nav" aria-label="Recursos"><a href="#css">CSS</a><a href="#json">JSON</a></nav>
  <section id="css">Estilos para la web</section>
  <section id="json">Tokens para otras plataformas</section>
</div>`,
    behavior: "Flechas, Inicio, Fin y Espacio. Sin script quedan los enlaces y todas las secciones a la vista.",
    avoid: "Repetir un `id`.",
    tokens: ["brand-selected"],
  },
  {
    id: "ayuda",
    name: "Ayuda contextual",
    classes: [],
    script: true,
    guide: '`data-k-tip` con un enlace o botón descrito por un `role="tooltip"`, y `interactions.js`',
    options: {},
    html: `<span data-k-tip>
  <a href="#paleta" aria-describedby="ayuda-paleta">Ver paleta</a>
  <span id="ayuda-paleta" role="tooltip">Consulta los valores de cada tema</span>
</span>`,
    behavior: "El foco o el puntero la muestran. Escape la oculta.",
    avoid: "Incluir controles dentro de la ayuda.",
    tokens: ["brand-foreground"],
  },
  {
    id: "comandos",
    name: "Paleta de comandos",
    classes: [],
    script: true,
    guide: "`data-k-commands` con un buscador, enlaces y un `output`, y `interactions.js`",
    options: {},
    html: `<div data-k-commands class="k-stack">
  <label class="k-field">Buscar acción <input class="k-input" type="search"></label>
  <a href="#tokens">Ver tokens</a>
  <a href="#instalar">Instalar</a>
  <output aria-label="Coincidencias"></output>
</div>`,
    behavior: "Escribir filtra y anuncia cuántas quedan. Tab y Enter activan una.",
    avoid: "Interpolar HTML escrito por el usuario.",
    tokens: ["field-border"],
  },
];
