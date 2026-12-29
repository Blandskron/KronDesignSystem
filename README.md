# KronDesignSystem · By BLANDSKRON

Un sistema de diseño para construir interfaces con HTML y CSS, con o sin framework. La primera alfa incluye 16 fichas de componentes, 13 plantillas y 10 identidades experimentales. El catálogo funciona sin conexión.

[Explorar el sitio](https://blandskron.github.io/KronDesignSystem/) · [Descargar v0.1.0-alpha.1](https://github.com/Blandskron/KronDesignSystem/releases/tag/v0.1.0-alpha.1) · [Paquete npm](https://www.npmjs.com/package/@blandskron/design-system) · [Contratos de componentes](docs/COMPONENT_CATALOG.md) · [Pruebas y alcance](docs/VALIDATION.md)

![Catálogo en modo claro con la marca KronFlow, selector de densidad y variantes de botones](docs/images/catalogo.png)

## Empezar con npm

Fija la versión para reproducir la primera entrega. Las API de esta alfa pueden cambiar.

```sh
npm install --save-exact @blandskron/design-system@0.1.0-alpha.1
```

Si tu aplicación usa un empaquetador, importa la hoja en el punto de entrada.

```js
import "@blandskron/design-system/kron.css";
```

Coloca la clase `.kron` en el contenedor de la interfaz. En React usa `className` en lugar de `class`.

```html
<main class="kron" data-theme="light" data-brand="kronflow" data-density="default">
  <section class="k-card k-stack">
    <h1>Preferencias</h1>
    <label class="k-field">
      Nombre del equipo
      <input class="k-input" name="team" autocomplete="organization">
    </label>
    <div class="k-row">
      <button type="button" class="k-button">Guardar</button>
      <button type="button" class="k-button" data-variant="secondary">Cancelar</button>
    </div>
  </section>
</main>
```

La aplicación controla las acciones de los botones. Para cargar solo KronFlow, sustituye la hoja completa por `@blandskron/design-system/core.css` y `@blandskron/design-system/brands/kronflow.css`, en ese orden.

## Usar HTML sin Node ni conexión

1. Descarga [el ZIP de la distribución](https://github.com/Blandskron/KronDesignSystem/releases/download/v0.1.0-alpha.1/kds-static-0.1.0-alpha.1.zip) y descomprímelo.
2. Abre `showcase/index.html` para copiar ejemplos. Explora `templates/index.html` y `examples/index.html` para ver páginas compuestas.
3. Copia la carpeta `dist/` completa junto a tu HTML, incluyendo las fuentes e iconos. Añade la hoja al `head` y utiliza el marcado anterior.

```html
<link rel="stylesheet" href="./dist/kron.css">
<!-- Opcional para pestañas, ayuda contextual y búsqueda de acciones -->
<script defer src="./dist/interactions.js"></script>
```

## Temas, densidad y marca

Modifica los atributos en la misma raíz `.kron`. El catálogo permite probar las combinaciones antes de integrarlas.

| Atributo | Opciones |
| --- | --- |
| `data-theme` | `light` o `dark` |
| `data-density` | `compact` (36 px), `default` (44 px) o `comfortable` (52 px) |
| `data-brand` | `krondesignsystem`, `blandskron`, `kronflow`, `kroncode`, `krondocs`, `kronshield`, `kronlearn`, `kronplan`, `kronforge` o `kroniam` |

### KronLearn en modo oscuro

La paleta separa el color de marca de los estados de éxito, advertencia y error. Para personalizar componentes propios utiliza los [tokens semánticos](docs/DESIGN_TOKENS.md).

![Paleta oscura de KronLearn con superficies, texto, acentos violetas y colores de estado](docs/images/tokens.png)

<details>
<summary>Ver formularios, mensajes, navegación y tarjetas con densidad compacta</summary>

![Ejemplos de controles y tarjetas de KronLearn en modo oscuro](docs/images/controles.png)

</details>

## Desarrollar y validar

Con Node 24, npm y uv, ejecuta desde la raíz del repositorio los siguientes comandos.

```sh
npm ci
npm run site
npm run lint
npm test
npm run fixtures
npx playwright install --with-deps chromium firefox webkit
npm run browser
```

Abre `site/showcase/index.html`. Para regenerar las capturas usa `node scripts/screenshots.mjs` después de compilar. Consulta las [integraciones](docs/INTEGRATION.md), la [arquitectura](ARCHITECTURE.md), las [instrucciones para agentes](AGENTS.md), la [guía de contribución](CONTRIBUTING.md) y las [mediciones](evals/README.md).

## Alcance de la primera entrega

Esta versión cierra el primer hito experimental. Las pruebas automáticas no acreditan conformidad WCAG. La revisión manual, las pruebas en WebView y la aprobación de identidades siguen en el [roadmap](docs/ROADMAP.md).

[Licencia MIT](LICENSE) · [Atribuciones](THIRD_PARTY_NOTICES.md) · [Seguridad](SECURITY.md)
