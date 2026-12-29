# Investigación comparativa · 29 diciembre 2026

Qué hacen otros sistemas de diseño, qué exigen los estándares y qué se sabe sobre agentes que construyen interfaces. Cada afirmación enlaza la fuente, leída ese día. La sección final reúne lo que no se pudo comprobar.

## Decisiones que salen de esta comparación

| Decisión para KDS | Evidencia | Qué se descarta |
|---|---|---|
| Un solo skill breve para quien consume KDS, con un verificador que pueda ejecutar. | Los archivos de contexto en general no elevan el éxito y encarecen la inferencia más de 20 % ([arXiv 2602.11988](https://arxiv.org/abs/2602.11988)). Los skills curados sí ayudan, y hasta tres módulos rinden más que un paquete exhaustivo ([SkillsBench](https://arxiv.org/abs/2602.12670)). | Añadir más skills o ampliar AGENTS.md sin medir. |
| Entregar la guía dentro del paquete npm e instalarla donde cada cliente la busca. | [Claude Code](https://code.claude.com/docs/en/skills) lee `.claude/skills`. [Codex](https://learn.chatgpt.com/docs/build-skills) y [Gemini CLI](https://geminicli.com/docs/cli/skills/) leen `.agents/skills`. En esta auditoría, instalar el paquete no añadió ni un byte al contexto del agente. | Suponer que un repositorio con AGENTS.md ya es descubrible. |
| Comprobar la página abierta en un navegador, con sus estados. | El verificador de [DESIGN.md](https://github.com/google-labs-code/design.md) revisa los pares de color declarados, no el resultado. El defecto más grave de KDS solo aparece al pasar el cursor. | Un linter que solo lea código fuente. |
| Un contrato JSON pequeño y propio por componente, del que salgan catálogo, skill, tipos y reglas. | [Storybook](https://storybook.js.org/docs/ai/manifests) ya genera manifiestos para agentes, pero declara que su esquema no es una API pública. Requiere además adoptar Storybook. | Depender de un formato ajeno que puede cambiar. |
| Guardar los tokens fuente en el formato DTCG 2025.10. | Es la [primera versión estable](https://www.w3.org/community/design-tokens/2025/10/28/design-tokens-specification-reaches-first-stable-version/) y la leen otras herramientas. | Presentarlo como estándar del W3C. Lo publica un grupo comunitario. |
| MCP más adelante y como envoltorio del mismo verificador. | La [revisión 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/changelog) cambió el núcleo del protocolo. Un agente con acceso a archivos ya puede usar el skill y el comando. | Construir un servidor antes de que un cliente sin archivos lo necesite. |
| Seguir con HTML nativo. Los adaptadores por framework son paquetes aparte. | [Radix](https://www.radix-ui.com/primitives/docs/overview/accessibility) resuelve roles, foco y teclado para React. [Material Web](https://github.com/material-components/material-web/discussions/5642) quedó en mantenimiento, sin trabajo futuro planificado. | Reescribir comportamiento complejo en el núcleo o apostar por componentes web propios. |

## Sistemas comparados

| Sistema | Qué ofrece | Para agentes | Qué toma KDS | Qué no toma |
|---|---|---|---|---|
| **Material 3** | Tokens en tres niveles, de referencia, de sistema y de componente ([documentación](https://raw.githubusercontent.com/material-components/material-web/main/docs/theming/README.md)). | No se encontró una herramienta oficial en las fuentes revisadas. | Separar valor, rol y uso. KDS ya tiene los dos primeros. | El tercer nivel, hasta que un consumidor necesite cambiar un solo componente. |
| **Carbon** | Roles que se mantienen entre temas. | [Servidor MCP](https://carbondesignsystem.com/developing/carbon-mcp/overview/) alojado, con búsqueda y auditoría de código, además de `llms.txt` y un skill. | La auditoría como herramienta de primera clase. | El servidor alojado. El acceso externo se pide aparte. |
| **Fluent** | Valores separados de sus alias. | [MCP oficial](https://github.com/microsoft/fluentui-blazor) solo para Blazor. | Nada nuevo. | Un servidor por framework. |
| **Ant Design** | Biblioteca amplia para React. | [CLI, MCP y `llms.txt`](https://ant.design/docs/react/for-agents) con instalación por cliente. | Un comando que prepara cada cliente. | El tamaño y la dependencia de React. |
| **shadcn/ui** | Código que se copia al proyecto desde un registro. | [Skill oficial](https://ui.shadcn.com/docs/skills) y [MCP sobre el registro](https://ui.shadcn.com/docs/registry/mcp). | Que el consumidor pueda ver y conservar el código. KronIAM, KronRAG y KronPlan ya copian KDS a su repositorio. | Copiar sin rastro de versión. KDS debe conservar la suma de verificación. |
| **Radix y Base UI** | Comportamiento accesible sin estilos. Radix [publicó cambios](https://www.radix-ui.com/primitives/docs/overview/releases) el 27 de diciembre de 2026. shadcn/ui [usa Base UI por defecto](https://raw.githubusercontent.com/shadcn-ui/ui/main/apps/v4/content/docs/changelog/2026-07-base-ui-default.mdx) desde julio. | Llega por medio de shadcn/ui. | Referencia de teclado y foco para menús, pestañas y diálogos. | Una dependencia en el núcleo. Un adaptador puede usarlos por dentro. |
| **Tailwind** | [Variables de tema](https://tailwindcss.com/docs/theme) que generan utilidades y también variables CSS. El tema se comparte como un archivo CSS. | Sin `llms.txt` propio. La dirección respondió 404. | Un archivo opcional que exponga los tokens KDS como tema de Tailwind. | Exigir Tailwind o publicar utilidades. |
| **Storybook** | Catálogo y pruebas por componente. | [Manifiestos y MCP](https://storybook.js.org/blog/storybook-mcp-for-react/). Declara 27 % menos tokens en una prueba propia. | Un manifiesto generado desde la fuente, nunca escrito a mano. | La herramienta completa. El catálogo estático actual pesa menos y funciona sin conexión. |
| **Figma** | Variables y componentes de diseño. | [Servidor MCP](https://www.figma.com/mcp/) y Code Connect, con una [reducción de 19,6 %](https://figma.com/blog/the-benefits-of-code-connect-in-mcp) en la duración mediana según su prueba. | Exportar tokens en DTCG. Figma [los importa](https://help.figma.com/hc/en-us/articles/15343816063383-Modes-for-variables) si las dimensiones van en px. | Code Connect. KDS no tiene hoy archivos de Figma que conectar. |
| **DESIGN.md** | Tokens y criterio visual en un solo archivo legible. | Formato alfa con [verificador de 11 reglas](https://github.com/google-labs-code/design.md) y salida JSON. | La salida JSON breve y la idea de describir el criterio visual junto a los tokens. | Adoptar el formato mientras sea alfa. |

## Estándares

**Tokens.** DTCG 2025.10 define formato, color y resolución de modos en [módulos separados](https://www.designtokens.org/tr/2025.10/). KDS usa una estructura parecida, sin tipos en la salida `tokens.json` y con el color como texto. Migrar es un cambio de la fuente. Los nombres `--kron-*` que usan los consumidores no cambian.

**Agent Skills.** La [especificación](https://agentskills.io/specification) pide que el nombre coincida con la carpeta, una descripción que diga qué hace y cuándo usarlo, y rutas relativas al propio skill. Recomienda menos de 5.000 tokens. Los doce skills de KDS cumplen el nombre y el tamaño. Fallan en lo demás: sus descripciones no dicen cuándo activarse y sus rutas apuntan a `docs/`, que no existe en un proyecto consumidor.

**AGENTS.md.** Claude Code lo lee desde la versión 2.1.277 y [solo si no hay CLAUDE.md](https://code.claude.com/docs/en/memory). La versión 2.1.220 instalada en este equipo no lo lee.

**MCP.** La revisión vigente eliminó el estado de sesión del núcleo y fijó un [mínimo de 12 meses](https://blog.modelcontextprotocol.io/posts/2026-07-28/) antes de retirar funciones. Ya es razonable construir sobre ella, si aparece la necesidad.

**Páginas legibles por agentes.** Lighthouse 13.9 trae una categoría en desarrollo que revisa el árbol de accesibilidad, `llms.txt` y WebMCP. Al ejecutarla en esta auditoría, las cuatro páginas de KDS obtuvieron 100. La parte de `llms.txt` no se evaluó porque KDS todavía no lo publica.

## Agentes que construyen interfaces

| Estudio | Resultado | Límite | Consecuencia para KDS |
|---|---|---|---|
| [Accesibilidad de sitios generados](https://arxiv.org/abs/2611.29822), noviembre 2026 | Ninguno de 90 sitios fue totalmente accesible. Un skill general de accesibilidad subió la nota de 88,06 a 92,13 y a la vez restó 19 puntos de corrección funcional. | Tres proyectos. | Medir función y accesibilidad en la misma prueba. Mejorar una puede empeorar la otra. |
| [SkillsBench](https://arxiv.org/abs/2602.12670), junio 2026 | Con skills curados el éxito pasó de 33,9 a 50,5 %. | 87 tareas generales, pocas de interfaz. | Vale la pena un skill, si es corto y curado. |
| [Archivos de contexto](https://arxiv.org/abs/2602.11988), septiembre 2026 | Sin mejora general del éxito y más de 20 % de costo adicional. | Tareas de corrección de código. | Cada línea de AGENTS.md debe justificar su costo. |
| [Vercel](https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals), enero 2026 | Un índice de 8 KB en AGENTS.md logró 100 %. El skill sin instrucciones no superó al agente solo, porque en 56 % de los casos no se activó. | Un proveedor evaluando su framework. | Comprobar que el skill se activa, no solo que existe. |
| [Cobertura automática](https://www.deque.com/automated-accessibility-testing-coverage/), Deque | Las pruebas automáticas encuentran 57 % de los problemas de accesibilidad. | Lo mide quien vende la herramienta. | axe sin errores no equivale a conformidad WCAG. |
| [UXBench](https://arxiv.org/abs/2606.16262), 2026 | La nota automática y la humana se parecen con una correlación de 0,635 y un intervalo de −0,19 a 1. | Ocho modelos. | Un modelo que juzga capturas sirve para señalar casos, no para decidir. |
| [Agentes que buscan problemas de accesibilidad](https://arxiv.org/abs/2611.35506), noviembre 2026 | Todavía no son informantes fiables. | Agentes de navegador. | La auditoría se apoya en reglas y personas. |

## Lo que no se pudo comprobar

- Las cifras de Storybook, Figma y Vercel provienen de sus autores. No se encontraron réplicas independientes.
- El estudio de 90 sitios se consultó por medio de un lector automático. Conviene revisar el artículo completo antes de citar sus cifras fuera de este proyecto.
- Ningún estudio encontrado mide un sistema de diseño solo con CSS. Por eso KDS necesita su propia medición, descrita en [evals](../evals/README.md).
- No se revisó la calidad visual de los sistemas comparados ni se instaló ninguno.
