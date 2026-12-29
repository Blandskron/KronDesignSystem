# Uso por agentes

## Si usas KDS en tu proyecto

```sh
npx @blandskron/design-system skill
```

Copia una guía breve en `.claude/skills`, para Claude Code, y en `.agents/skills`, para Codex y Gemini CLI. Con `--client claude`, `codex` o `gemini` la copia solo para uno. Repite el comando al actualizar KDS. La carga se comprobó en Claude Code. En los otros dos sigue la ubicación que indica su documentación.

El agente también puede leer `docs/COMPONENT_CATALOG.md`, `dist/llms.txt` y `dist/contracts.json` dentro del paquete.

## Si trabajas en este repositorio

[AGENTS.md](../AGENTS.md) es el índice. Los skills de mantenimiento están en `.agents/skills` y se pueden abrir como Markdown desde la raíz. Su evaluación está en [AGENT_CAPABILITIES.md](AGENT_CAPABILITIES.md).

El buscador de `ui-ux-pro-max` funciona sin conexión y necesita Python. Consulta `data/data-provenance.json` y conserva las atribuciones. No ejecutes código de ejemplo de bases de conocimiento sin revisión. Para trabajo de ingeniería consulta KronForge.
