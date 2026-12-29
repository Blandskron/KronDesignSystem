---
name: kron-design-system
description: Construye, migra o revisa interfaces web con KronDesignSystem (clases k-*, tokens --kron-*). Úsalo al crear o modificar pantallas, formularios, tablas, diálogos o temas en un proyecto que tenga @blandskron/design-system. Build or restyle UI with KDS.
---

# KronDesignSystem

CSS sin dependencias. Trabaja con HTML nativo: el comportamiento (validación, diálogos, filtros, foco) lo escribes tú.

## Empezar

```html
<html lang="es" class="kron" data-theme="system" data-brand="kronflow">
<link rel="stylesheet" href="node_modules/@blandskron/design-system/dist/kron.css">
```

- Una sola raíz `.kron`; no la anides. `data-theme`: `system` sigue al dispositivo, `light` o `dark` lo fijan.
- `data-density`: `compact`, `default` o `comfortable`. Marcas: krondesignsystem, blandskron, kronflow, kroncode, krondocs, kronshield, kronlearn, kronplan, kronforge, kroniam.

## Piezas

| Necesitas | Marcado |
|---|---|
| Página | `main.k-container` · columnas con navegación: `.k-shell` · apilar: `.k-stack` · fila: `.k-row` · rejilla: `.k-grid` · primer enlace: `a.k-skip` |
| Botón | `button.k-button` · `data-variant="secondary"`, `"quiet"` o `"danger"` · espera: `aria-busy="true"` · activado: `aria-pressed="true"` |
| Campo | `label.k-field` que envuelve texto e `input`, `select` o `textarea` con `.k-input` |
| Error de campo | `aria-invalid="true"` + `aria-describedby="id"` hacia `<span class="k-error" id="id">` |
| Casilla u opción | `label.k-choice` con `input.k-check` de tipo `checkbox` o `radio` |
| Interruptor | `label.k-choice` con `<input type="checkbox" role="switch" class="k-check">` |
| Aviso | `.k-alert` con `data-status="success"`, `"warning"`, `"error"` o `"info"` · etiqueta: `.k-badge` con los mismos |
| Tabla | `<div class="k-scroll" tabindex="0" role="region" aria-label="…"><table class="k-table">` con `caption` y `th scope` |
| Diálogo | `dialog.k-dialog` con `aria-labelledby`, abierto con `showModal()` |
| Navegación | `nav.k-nav` con `aria-current="page"` · barra: `.k-toolbar` · tarjeta: `.k-card` |
| Texto | secundario: `.k-muted` · solo para lector de pantalla: `.k-sr-only` |
| Otros | `.k-spinner`, `.k-skeleton`, `.k-avatar`, `.k-icon`, `.k-divider` |

Color propio solo con tokens: `--kron-text`, `--kron-secondary`, `--kron-bg`, `--kron-surface`, `--kron-divider`, `--kron-control`, `--kron-brand-foreground`, `--kron-success`, `--kron-warning`, `--kron-error`, `--kron-info`. Espacio: `--kron-space-1/2/3/4/6/8`.

Ejemplos completos, pestañas y ayudas: `node_modules/@blandskron/design-system/docs/COMPONENT_CATALOG.md`. Ábrelo solo si lo necesitas.

## Lo que suele fallar

- Al enviar con errores, lleva el foco al primer campo inválido y conserva lo escrito. Al restablecer, borra también los errores.
- Anuncia resultados y confirmaciones en un `role="status"` que exista desde el principio.
- Un botón repetido por fila nombra su fila: `aria-label="Eliminar Manual"`.
- Al cerrar un diálogo el foco vuelve a quien lo abrió; si esa fila desapareció, a un lugar estable.
- Al migrar, conserva `id`, clases y eventos que use el código existente.
