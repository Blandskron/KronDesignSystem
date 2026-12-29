# Integración

## Con empaquetador

```js
import "@blandskron/design-system/kron.css";
// O el núcleo y una sola marca
import "@blandskron/design-system/core.css";
import "@blandskron/design-system/brands/kroncode.css";
```

Las clases son globales. En React usa `className`. Vue, Svelte y Angular aceptan `class`.

## Sin empaquetador

Copia `dist` completo, con sus fuentes e iconos, y enlaza `kron.css`. En Django, colócalo en los estáticos.

```html
{% load static %}
<link rel="stylesheet" href="{% static 'kds/kron.css' %}">
```

## Tus estilos

KDS vive en la capa `kron`. Cualquier regla tuya fuera de una capa la reemplaza, sin `!important`. Si usas capas, declara el orden primero.

```css
@layer kron, app;
```

## Pestañas, ayuda y comandos

```js
import "@blandskron/design-system/interactions.js";
```

Se carga una vez. También atiende lo que un framework agregue después, y no necesita limpieza al desmontar.

## Actualizar de 0.1 a 0.2

No hay clases ni tokens retirados. Lo que cambia a la vista está en [CHANGELOG.md](https://github.com/Blandskron/KronDesignSystem/blob/main/CHANGELOG.md). Para volver atrás, fija la versión anterior.

`examples/frameworks.js` y `examples/render.py` contienen las integraciones que se prueban con `npm run fixtures`. Las aplicaciones móviles con WebView siguen sin verificar.
