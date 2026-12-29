---
name: kron-design-system
description: Construye, migra o revisa interfaces web con KronDesignSystem (clases k-*, tokens --kron-*). Úsalo al crear o modificar pantallas, formularios, tablas, diálogos o temas en un proyecto que tenga @blandskron/design-system. Build or restyle UI with KDS.
---

# KronDesignSystem

CSS sin dependencias. Trabaja con HTML nativo: el comportamiento (validación, diálogos, filtros, foco) lo escribes tú.

## Empezar

```html
<html lang="es" class="kron" data-brand="kronflow">
<link rel="stylesheet" href="node_modules/@blandskron/design-system/dist/kron.css">
<script>
  const oscuro = matchMedia("(prefers-color-scheme: dark)");
  const tema = () => (document.documentElement.dataset.theme = oscuro.matches ? "dark" : "light");
  tema(); oscuro.onchange = tema;
</script>
```

- Una sola raíz `.kron`; no la anides. KDS **no** sigue el tema del sistema por sí solo: usa el script anterior.
- `data-density`: `compact`, `default` o `comfortable`. Marcas: krondesignsystem, blandskron, kronflow, kroncode, krondocs, kronshield, kronlearn, kronplan, kronforge, kroniam.

## Piezas

| Necesitas | Marcado |
|---|---|
| Página | `main.k-container` · columnas con navegación: `.k-shell` · apilar: `.k-stack` · fila: `.k-row` · rejilla: `.k-grid` |
| Botón | `button.k-button` · `data-variant="secondary"`, `"quiet"` o `"danger"` · espera: `aria-busy="true"` |
| Campo | `label.k-field` que envuelve texto e `input`, `select` o `textarea` con `.k-input` |
| Casilla, radio, interruptor | `input.k-check` (interruptor: `role="switch"`) dentro de su `label` |
| Error de campo | `aria-invalid="true"` + `aria-describedby="id"` hacia `<span class="k-error" id="id">` |
| Aviso | `.k-alert` con `data-status="success"`, `"warning"` o `"error"` · etiqueta: `.k-badge` con `data-status` |
| Tabla | `<div class="k-scroll" tabindex="0" role="region" aria-label="…"><table class="k-table">` con `caption` y `th scope` |
| Diálogo | `dialog.k-dialog` con `aria-labelledby`, abierto con `showModal()` |
| Navegación | `nav.k-nav` con `aria-current="page"` · tarjeta: `.k-card` · texto secundario: `.k-muted` |

Color propio solo con tokens: `--kron-text`, `--kron-secondary`, `--kron-bg`, `--kron-surface`, `--kron-divider`, `--kron-control`, `--kron-brand-foreground`, `--kron-success`, `--kron-warning`, `--kron-error`, `--kron-info`. Espacio: `--kron-space-1/2/3/4/6/8`.

## Lo que suele fallar

- Al enviar con errores, lleva el foco al primer campo inválido y conserva lo escrito. Al restablecer, borra también los errores.
- Anuncia resultados y confirmaciones en un `role="status"` que exista desde el principio.
- Un botón repetido por fila nombra su fila: `aria-label="Eliminar Manual"`.
- Al cerrar un diálogo el foco vuelve a quien lo abrió; si esa fila desapareció, a un lugar estable.
- Al migrar, conserva `id`, clases y eventos que use el código existente.

## Antes de terminar

Desde la raíz del proyecto:

```bash
node node_modules/@blandskron/design-system/bin/kds.mjs check index.html
```

Abre la página en claro, oscuro y 360 px, y dice qué falla y dónde. Corrige y repite hasta que diga «Sin problemas». No comprueba el flujo de la tarea: repásalo tú contra lo pedido.
