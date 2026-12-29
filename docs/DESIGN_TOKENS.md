# Tokens

Son variables CSS con el prefijo `--kron-`. Cambian solas con el tema y la marca, así que un color hecho con tokens funciona en ambos temas.

| Uso | Tokens |
|---|---|
| Fondos | `bg`, `canvas`, `surface`, `raised` |
| Texto | `text`, `secondary`, `tertiary` |
| Líneas | `divider` decora, `control` delimita un control |
| Marca | `brand-foreground` para texto e iconos, `brand-subtle` y `brand-selected` para fondos, `brand-hover`, `brand-active`, `brand-focus` |
| Estados | `success`, `warning`, `error`, `info`, y su fondo, como `success-subtle` |
| Gráficos | `series-a`, `series-b`, siempre con rótulo |
| Espacio | `space-1` (4 px), `space-2` (8), `space-3` (12), `space-4` (16), `space-6` (24), `space-8` (32) |
| Texto y forma | `small`, `body`, `title`, `weight`, `bold`, `line`, `sans`, `mono`, `radius`, `icon` |
| Movimiento | `motion`, que vale 0 con movimiento reducido, y `ease` |

La compilación comprueba que cada texto alcance 4,5:1 sobre los cuatro fondos y que `control` alcance 3:1. `brand-base` es el color original de la marca y no garantiza contraste.

## Archivos

`tokens.json`, `tokens.js` con sus tipos, `tokens.scss` y `tokens.css`, todos en `dist`. Los colores están en sRGB hexadecimal.

## Editarlos

Las escalas están en `tokens/primitives/base.json`, los roles en `tokens/semantic/themes.json`, los alias en `tokens/components/controls.json` y las marcas en `tokens/brands/registry.json`. Un alias se escribe `{nombre}`, con una sintaxis inspirada en DTCG. El resultado es un formato propio y no declara conformidad con DTCG. `npm run build` rechaza claves repetidas, ciclos, tipos incorrectos y pares ilegibles.
