import contracts, { root } from "../components/contracts.mjs";

const REPO = "https://github.com/Blandskron/KronDesignSystem";
const SITE = "https://blandskron.github.io/KronDesignSystem";
const values = (options) =>
  Object.entries(options)
    .map(([name, list]) => (list.length ? "`" + name + "`: " + list.map((v) => "`" + v + "`").join(", ") : "`" + name + "`"))
    .join(" · ");

export function documents(brands) {
  const base = { ...root, options: { ...root.options, "data-brand": brands } };
  const catalog = `# Componentes

<!-- Generado por npm run build desde components/contracts.mjs. No lo edites a mano. -->

Cada pieza es HTML nativo con una clase \`k-*\`, dentro de una raíz \`.kron\`. Se pueden probar en el [catálogo](${SITE}/showcase/). Todas son [experimentales](QUALITY_GATES.md#niveles-de-madurez).

| Necesitas | Marcado |
|---|---|
| [Raíz](#raíz) | \`class="kron"\` en \`html\` o \`body\`, una sola vez |
${contracts.map((c) => `| [${c.name}](#${anchor(c.name)}) | ${c.guide} |`).join("\n")}

## Raíz

\`\`\`html
<html lang="es" class="kron" data-theme="system" data-brand="kronflow">
\`\`\`

**Opciones.** ${values(base.options)}

No anides una raíz dentro de otra. La interior pierde la marca.

${contracts
  .map((c) =>
    [
      `## ${c.name}`,
      "```html\n" + c.html + "\n```",
      Object.keys(c.options).length ? `**Opciones.** ${values(c.options)}` : "",
      `**Comportamiento.** ${c.behavior}`,
      `**Evita.** ${c.avoid}`,
      `**Tokens.** ${c.tokens.map((t) => "`--kron-" + t + "`").join(", ")}`,
      c.script ? "Necesita `interactions.js`, que también atiende el contenido agregado después de cargar la página." : "",
    ]
      .filter(Boolean)
      .join("\n\n"),
  )
  .join("\n\n")}
`;
  const llms = `# KronDesignSystem

> Sistema de diseño en CSS, sin dependencias ni JavaScript obligatorio. Se usa con HTML nativo, clases \`k-*\` y tokens \`--kron-*\`, en cualquier framework. Los formularios, diálogos y filtros los programa cada aplicación.

Instala \`@blandskron/design-system\` y enlaza \`dist/kron.css\`. Pon \`class="kron" data-theme="system" data-brand="kronflow"\` en \`html\`. Marcas: ${brands.join(", ")}. Densidad: ${root.options["data-density"].join(", ")}.

## Componentes

${contracts.map((c) => `- [${c.name}](${REPO}/blob/main/docs/COMPONENT_CATALOG.md#${anchor(c.name)}): ${c.guide}`).join("\n")}

## Documentación

- [Componentes](${REPO}/blob/main/docs/COMPONENT_CATALOG.md): ejemplo, opciones y comportamiento de cada pieza
- [Tokens](${REPO}/blob/main/docs/DESIGN_TOKENS.md): colores, espacios y tipografía
- [Temas](${REPO}/blob/main/docs/THEMING.md): tema, densidad y marca
- [Integración](${REPO}/blob/main/docs/INTEGRATION.md): HTML, Django, React, Vue y Angular
- [Skill para agentes](${REPO}/blob/main/skills/kron-design-system/SKILL.md): guía breve para construir pantallas
- [Catálogo en vivo](${SITE}/showcase/): cada componente con sus estados

## Optional

- [Contratos en JSON](${SITE}/dist/contracts.json): los mismos datos para programas
- [Cambios](${REPO}/blob/main/CHANGELOG.md): qué cambió en cada versión
`;
  return { catalog, llms, json: JSON.stringify({ schema: "kds-contracts/1", root: base, components: contracts }, null, 2) + "\n" };
}
const anchor = (name) =>
  name.toLowerCase().replace(/[^\p{L}\p{N} -]/gu, "").replaceAll(" ", "-");
