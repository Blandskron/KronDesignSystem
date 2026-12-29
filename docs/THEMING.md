# Temas

Se eligen con atributos en la raíz `.kron`. Lo mejor es ponerla en `html`, para que cubra toda la página y sus barras de desplazamiento.

| Atributo | Valores | Sin el atributo |
|---|---|---|
| `data-theme` | `system`, `light`, `dark` | Claro |
| `data-density` | `compact` (36 px), `default` (44 px), `comfortable` (52 px) | 44 px |
| `data-brand` | El nombre de la marca en minúsculas | Monocromo |

`system` sigue la preferencia del dispositivo y cambia con ella, sin JavaScript. Para ofrecer una elección propia, guarda `light` o `dark` y aplícalo antes de pintar la página.

```html
<script>
  const tema = localStorage.getItem("tema");
  if (tema) document.documentElement.dataset.theme = tema;
</script>
```

No anides una raíz dentro de otra, porque la interior pierde la marca.

`themes/light.css` y `themes/dark.css` traen los valores de un solo tema. Cárgalos junto a la marca, sin `data-theme`.
