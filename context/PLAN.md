<!-- PENDING-REVIEW -->
# GTML: traductor y cheat sheet

Un traductor GTML en archivos separados (diccionario JSON, página en texto plano y JavaScript que recorre el DOM) y una cheat sheet que enseña cada etiqueta, un día de pierna de ejemplo y un playground.

Se abre con un servidor local (`npx serve` o `python -m http.server` en `C:\dev\projects\discretos\GTML`). `fetch` no funciona con doble clic.

## Archivos

- [data/gtml.json](../data/gtml.json) — diccionario. Datos solo: equivalencias, atributos, etiquetas vacías, alias y el texto de cada ficha.
- [js/gtml.js](../js/gtml.js) — traductor. Lo usan la página de ejemplo y la cheat sheet.
- [pages/page.gtml](../pages/page.gtml) — fragmento de un miércoles de pierna. Sin `<html>` ni `<body>`.
- [preview.html](../preview.html) — página casi vacía que traduce `pages/page.gtml` antes del primer pintado.
- [css/preview.css](../css/preview.css) — aspecto de lo ya traducido (series, suplementos, recepción, ducha).
- [index.html](../index.html) — cheat sheet.

```mermaid
flowchart TD
  json["data/gtml.json"] --> js["js/gtml.js"]
  page["pages/page.gtml"] --> js
  js --> preview["preview.html"]
  js --> sheet["index.html"]
  json --> sheet
```

## Diccionario

Cada etiqueta lleva `html`, `zone`, `summary`, `attrs` y `example`. El traductor solo usa `html`. La cheat sheet usa el resto.

Zonas y equivalencias:

- Entrada: `recepcion` → `header`, `day` → `p` (`routine`), `torno` → `a` (`member`, `to`).
- Sala: `floor` → `main`, `dumbbell` y `barbell` → `article` (`exercise`, `load`, `reps`, `sets`), `cable` → `article` (esos más `queue`), `rack` → `ul`, `plate` → `li` (`kg`), `superset` → `div`, `exercise` → `button`, `rest` → `br`.
- Suplementos: `creatine` (`grams`), `caffeine` (`mg`), `whey-protein` (`scoops`, `flavor`), `water-bottle` (`liters`) → `p`.
- Ducha: `shower` → `footer` (`shampoo`, `gel`, `temperature`), `towel` → `span`.
- Texto: `gymbro` → `h1`, `coach` → `blockquote`, `pr` → `mark`, `gains` → `progress` (`value`, `max`), `spot` → `a` (`to`), `clipboard` → `form`, `check-in` → `input`.

Atributos globales en `attrs`:

- `member` y `pump` → `id` (uno u otro en la misma etiqueta).
- `gainz` → `class`.
- `to` → `href`.
- Los de entreno (`routine`, `exercise`, `load`, `reps`, `sets`, `queue`, `liters`, `grams`, `mg`, `scoops`, `flavor`, `temperature`, `kg`) → `data-*`.
- Los de estilo (`weight`, `bulk`, `cut`, `sweat`, `stretch`, `lean`, `bulky`) → `width`, `padding`, `margin`, `opacity`, `letter-spacing` y `font-weight`; se aplican siempre.
- `lean` y `bulky` usan `font-weight: 300` y `700` respectivamente cuando el atributo está vacío.
- `shampoo` y `gel` se quedan como atributos vacíos: presentes significa sí.

`load` son los kilos. Los atributos de estilo traducidos también están en `styleAttrs` (`width`, `padding`, `margin`, `opacity`, `letter-spacing`, `font-weight`), así que se aplican como estilos CSS; por ejemplo, `weight="80px"` acaba en `style.width`.

`void`: `["rest"]`. `aliases`: `descanso` → `rest`.

Los atributos de estilo se traducen siempre: `weight` → `width`, `bulk` → `padding`, `cut` → `margin`, `sweat` → `opacity`, `stretch` → `letter-spacing`, `lean` y `bulky` → `font-weight` (300 y 700 por defecto si el valor está vacío). `tempo` no se aliasa: en una máquina sigue siendo el tempo de la serie.

## Traductor

En [js/gtml.js](../js/gtml.js), módulo con `await` de `data/gtml.json` y esta API:

- `getMap()` — el JSON ya cargado.
- `translate(src)` — devuelve un `DocumentFragment` y el HTML en texto.

Pasos de `translate`:

1. Meter `src` en un `<template>` para parsear sin ejecutar scripts.
2. Reparar vacías: si el nombre está en `void`, sacar los hijos y dejarlos justo después. Así un `<rest>` sin cierre no se traga el resto, y el `/>` no hace falta.
3. Recorrer el árbol. Resolver alias. Crear la etiqueta `html`. Poner `data-gtml` con el nombre original (`descanso` guarda `rest`).
4. Atributos: ignorar los que empiezan por `on`. Si el nombre real está en `styleAttrs`, asignar `el.style`, aplicando `attrDefaults` cuando corresponda. Si no, `setAttribute`.
5. Si el elemento no tiene texto ni hijos, rellenar desde los datos: mancuerna, barra y polea como `sentadilla · 80kg × 5`; botella, creatina, cafeína y whey con su cantidad; `day` con el texto que ya traiga o con `routine`.

[preview.html](../preview.html) pide `pages/page.gtml`, traduce y añade el resultado al `body`. El `body` nace con `visibility: hidden` y pasa a visible al terminar. Si el `fetch` falla, muestra el error y se hace visible, para no quedarse en blanco.

## Página de ejemplo

[pages/page.gtml](../pages/page.gtml) es el bloque ya cerrado: recepción con `day routine="leg-day"` y `torno`, sala con cafeína, mancuerna, `exercise`, `rest`, polea con `queue="12-teenagers"`, botella, whey y creatina, y ducha con `shampoo`, `gel` y `towel`. Los kilos van en `load`.

## Cheat sheet

[index.html](../index.html) construye las fichas recorriendo `data/gtml.json`, agrupadas por zona. Cada ficha muestra el nombre, la etiqueta HTML, el resumen y los atributos. Al abrirla: el ejemplo, la preview (el mismo `translate` y [css/preview.css](../css/preview.css) bajo un contenedor `.preview`) y el HTML resultante, con un botón de copiar.

Debajo, el día entero: el texto de `pages/page.gtml`, su preview y su HTML.

El playground es un textarea con ese mismo texto. Cada cambio vuelve a traducir y aplica las equivalencias de estilo por defecto. En estrecho, el texto queda arriba y la preview abajo.

## Comprobación

Con el servidor en marcha, en el navegador:

- `preview.html` muestra el día de pierna ya traducido, sin flash de etiquetas GTML.
- `index.html` lista las zonas, abre una ficha de `dumbbell` y se ve la serie y el `<article data-gtml="dumbbell">`.
- El playground refleja una edición, `rest` no se traga lo de después, y `weight="80px"` cambia el ancho. Comprueba también `bulk="1rem"`, `cut="1rem"`, `sweat="0.5"`, `stretch="2px"`, y los valores por defecto de `lean` y `bulky`.
- Una etiqueta desconocida se conserva y se ve en el HTML resultante.
