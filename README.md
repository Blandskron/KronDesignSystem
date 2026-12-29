# KronDesignSystem · By BLANDSKRON

Un sistema de diseño en CSS para construir interfaces con HTML, con o sin framework. Incluye 27 clases, 13 plantillas, 10 marcas experimentales, temas claro y oscuro, y tres densidades. Funciona sin conexión y no exige JavaScript.

[Explorar el sitio](https://blandskron.github.io/KronDesignSystem/) · [Catálogo en vivo](https://blandskron.github.io/KronDesignSystem/showcase/) · [Componentes](https://github.com/Blandskron/KronDesignSystem/blob/main/docs/COMPONENT_CATALOG.md) · [Descargar](https://github.com/Blandskron/KronDesignSystem/releases/latest) · [Cambios](https://github.com/Blandskron/KronDesignSystem/blob/main/CHANGELOG.md)

![Catálogo en modo claro con la marca KronFlow, selector de densidad y variantes de botones](https://raw.githubusercontent.com/Blandskron/KronDesignSystem/main/docs/images/catalogo.png)

## Empezar

```sh
npm install --save-exact @blandskron/design-system@0.2.1
```

El mismo archivo está en la [versión 0.2.1 de GitHub](https://github.com/Blandskron/KronDesignSystem/releases/tag/v0.2.1), con su suma para compararlo. En npm, `latest` recibe solo versiones sin sufijo.

Importa la hoja en el punto de entrada de tu aplicación.

```js
import "@blandskron/design-system/kron.css";
```

Pon la clase `kron` en `html`, una sola vez, y usa HTML nativo con las clases `k-*`. En React usa `className`.

```html
<html lang="es" class="kron" data-theme="system" data-brand="kronflow">
  <body>
    <main class="k-container k-stack">
      <h1>Preferencias</h1>
      <form class="k-card k-stack">
        <label class="k-field">
          Nombre del equipo
          <input class="k-input" name="team" autocomplete="organization">
        </label>
        <label class="k-choice">
          <input class="k-check" type="checkbox" role="switch" name="alerts"> Avisos por correo
        </label>
        <div class="k-row">
          <button class="k-button">Guardar</button>
          <button type="button" class="k-button" data-variant="secondary">Cancelar</button>
        </div>
      </form>
    </main>
  </body>
</html>
```

Las acciones, la validación y los diálogos los programa tu aplicación. Cada pieza, con su ejemplo y sus opciones, está en [Componentes](https://github.com/Blandskron/KronDesignSystem/blob/main/docs/COMPONENT_CATALOG.md).

## Tema, densidad y marca

Son atributos de la misma raíz.

| Atributo | Opciones |
| --- | --- |
| `data-theme` | `system` sigue al dispositivo. `light` y `dark` lo fijan. Sin el atributo, el tema es claro. |
| `data-density` | `compact` (36 px), `default` (44 px) o `comfortable` (52 px) |
| `data-brand` | `krondesignsystem`, `blandskron`, `kronflow`, `kroncode`, `krondocs`, `kronshield`, `kronlearn`, `kronplan`, `kronforge` o `kroniam` |

Para cargar una sola marca, sustituye `kron.css` por `core.css` y `brands/kronflow.css`, en ese orden. Los colores, espacios y tipografías están en [Tokens](https://github.com/Blandskron/KronDesignSystem/blob/main/docs/DESIGN_TOKENS.md).

![Paleta oscura de KronLearn con superficies, texto, acentos violetas y colores de estado](https://raw.githubusercontent.com/Blandskron/KronDesignSystem/main/docs/images/tokens.png)

## Con agentes de código

El paquete trae una guía breve con la clase de cada pieza y los errores frecuentes. Este comando la copia donde la leen Claude Code, Codex y Gemini CLI.

```sh
npx @blandskron/design-system skill
```

Las [mediciones](https://github.com/Blandskron/KronDesignSystem/blob/main/evals/README.md) comparan agentes con y sin KDS, y se pueden repetir.

## Sin Node ni conexión

1. Descarga [el ZIP](https://github.com/Blandskron/KronDesignSystem/releases/download/v0.2.1/kds-static-0.2.1.zip) y descomprímelo.
2. Abre `showcase/index.html` para copiar ejemplos.
3. Copia la carpeta `dist/` completa junto a tu HTML, con sus fuentes e iconos.

```html
<link rel="stylesheet" href="./dist/kron.css">
<!-- Opcional, para pestañas, ayuda contextual y paleta de comandos -->
<script defer src="./dist/interactions.js"></script>
```

## Desarrollar

Con Node 24, npm y uv, desde la raíz del repositorio.

```sh
npm ci
npm test
npm run lint
npm run fixtures
npx playwright install --with-deps chromium firefox webkit
npm run browser
npm run site
```

Consulta la [arquitectura](https://github.com/Blandskron/KronDesignSystem/blob/main/ARCHITECTURE.md), la [guía de contribución](https://github.com/Blandskron/KronDesignSystem/blob/main/CONTRIBUTING.md) y las [instrucciones para agentes](https://github.com/Blandskron/KronDesignSystem/blob/main/AGENTS.md).

## Estado

**En pausa desde el 29 de diciembre de 2026, en la 0.2.1.** Solo recibe correcciones y seguridad. El roadmap explica [qué entra y cuándo se retoma](https://github.com/Blandskron/KronDesignSystem/blob/main/docs/ROADMAP.md#en-pausa).

Es una versión previa a la 1.0, y una versión menor puede cambiar la API. Las pruebas automáticas cubren contraste y estados en las 10 marcas, y no acreditan conformidad WCAG. Falta la revisión con lector de pantalla, la prueba en aplicaciones móviles y la aprobación de cada marca. El plan está en el [roadmap](https://github.com/Blandskron/KronDesignSystem/blob/main/docs/ROADMAP.md) y las pruebas, en [Validación](https://github.com/Blandskron/KronDesignSystem/blob/main/docs/VALIDATION.md).

[Licencia MIT](https://github.com/Blandskron/KronDesignSystem/blob/main/LICENSE) · [Atribuciones](https://github.com/Blandskron/KronDesignSystem/blob/main/THIRD_PARTY_NOTICES.md) · [Seguridad](https://github.com/Blandskron/KronDesignSystem/blob/main/SECURITY.md)
