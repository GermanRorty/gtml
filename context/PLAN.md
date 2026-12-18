<!-- PENDING-REVIEW -->
# GTML: traductor y cheat sheet

Un traductor GTML en archivos separados (diccionario JSON, página en texto plano y JavaScript que recorre el DOM) y una cheat sheet que enseña cada etiqueta, un día de pierna de ejemplo y un playground.

Se abre con un servidor local (`npx serve` o `python -m http.server` en `C:\dev\projects\discretos\GTML`). `fetch` no funciona con doble clic.

## Archivos

- [data/gtml.json](../data/gtml.json) — diccionario. Datos solo: equivalencias, atributos, etiquetas vacías, alias y el texto de cada ficha.
- [js/gtml.js](../js/gtml.js) — traductor. Lo usan la página de ejemplo y la cheat sheet.
- [pages/page.gtml](../pages/page.gtml) — fragmento de un miércoles de pierna. Sin `<html>` ni `<body>`.
- [preview.html](../preview.html) — página casi vacía que traduce `pages/page.gtml` antes del primer pintado.
- [css/preview.css](../css/preview.css) — aspecto de la muestra traducida: jerarquía, ejercicios, formularios y métricas.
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

Cada etiqueta lleva `html`, `zone`, `summary`, `attrs` y `example`. El traductor usa `html` y aplica además la regla numérica de `headline`; la cheat sheet usa el resto. `headline` tiene `h1` como destino por defecto, pero `level="1"`–`"6"` selecciona dinámicamente de `h1` a `h6`.

`attrDescriptions` define en lenguaje natural qué significa cada atributo. Las tarjetas muestran de forma compacta la equivalencia GTML → HTML; el signo `?` revela la explicación al pasar el cursor o al pulsarlo, sin abrir la ficha de la etiqueta.

Las zonas usan categorías de HTML y no ubicaciones físicas del gimnasio:

- Estructura: `recepcion` → `header`, `wayfinding` → `nav`, `floor` → `main`, `muscle-group` → `section`, `routine` → `article`, `spotter` → `aside`, `shower` → `footer`.
- Bloques y listas: `rack` → `ul`, `circuit` → `ol`, `set` → `li`, `lift` → `div`.
- Texto y formato: `headline` → `h1`–`h6` según `level`, `day` → `time`, `log` → `p`, `coach` → `blockquote`, `pr` → `mark`, `effort` → `strong`, `drive` → `em`, `towel` → `span`, `rest` → `br`, `rack-divider` → `hr`, `move-code` → `code`, `workout-log` → `pre`.
- Navegación y acciones: `torno` → `a`, `exercise` → `button`.
- Formularios: `clipboard` → `form`, `cue` → `label`, `intake` → `input`, `choice` → `select`, `choice-option` → `option`, `training-note` → `textarea`.
- Datos y medios: `gains` → `progress`, `intensity` → `meter`, `gym-photo` → `img`.

La jerarquía de entrenamiento sigue `floor → muscle-group → routine → rack → set → lift`, equivalente a `main → section → article → ul → li → div`. Un superset se expresa como `formation="superset"` en `set`, sin duplicar etiquetas contenedoras.

`headline` es una etiqueta GTML única con niveles numéricos: `<headline level="1">` produce `<h1>`, hasta `level="6"` → `<h6>`. `level` se consume al traducir, no se emite como atributo HTML.

`intake` es un campo de formulario. `kind` debe ser un tipo válido de `<input>` (`number`, `text`, `checkbox`, etc.); `product` identifica la ingesta y `amount`/`unit` describen su cantidad. Por ejemplo, creatina: `<intake kind="number" product="creatine" amount="5" unit="g">`.

Los atributos comunes se declaran en `globalAttrs`; el diccionario `attrs` contiene las equivalencias de nombres:

- `member` y `pump` → `id` (uno u otro en la misma etiqueta).
- `gainz` → `class`.
- `to` → `href`.
- Los de entreno (`exercise`, `equipment`, `load`, `reps`, `sets`, `queue`, `formation`, `seconds`, `rounds`, `category`, `product`, `unit`, `flavor`, `temperature`) → `data-*`.
- `kind` → `type`; `amount` → `value`.
- Los de estilo (`weight`, `bulk`, `cut`, `sweat`, `stretch`, `lean`, `bulky`) → `width`, `padding`, `margin`, `opacity`, `letter-spacing` y `font-weight`; se aplican siempre.
- `lean` y `bulky` usan `font-weight: 300` y `700` respectivamente cuando el atributo está vacío.
- `shampoo` y `gel` se quedan como atributos vacíos: presentes significa sí.

`load` es la carga del ejercicio. Los atributos de estilo traducidos también están en `styleAttrs` (`width`, `height`, `color`, `padding`, `margin`, `opacity`, `letter-spacing`, `font-weight`), así que se aplican como estilos CSS; por ejemplo, `weight="80px"` acaba en `style.width`. Para imágenes se usa el mismo alias (`weight="96px"`), no `width="96"`: el valor convertido es una propiedad CSS y necesita unidad.

`void`: `["rest", "rack-divider", "intake", "gym-photo"]`. `aliases`: `descanso` → `rest`.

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
5. Para `headline`, validar `level` (1–6), crear el encabezado correspondiente y consumir ese atributo. El resto del contenido se conserva tal cual; las ingestas son controles de formulario, no párrafos autogenerados.

[preview.html](../preview.html) pide `pages/page.gtml`, traduce y añade el resultado al `body`. El `body` nace con `visibility: hidden` y pasa a visible al terminar. Si el `fetch` falla, muestra el error y se hace visible, para no quedarse en blanco.

## Página de ejemplo

[pages/page.gtml](../pages/page.gtml) muestra la estructura nueva: recepción, fecha, grupo muscular, rutina, rack de series y ejercicios, superset mediante `formation`, campos de ingesta, notas, métricas y ducha.

## Cheat sheet

[index.html](../index.html) construye las fichas recorriendo `data/gtml.json`, agrupadas por zona. Cada ficha muestra el nombre, la etiqueta HTML, el resumen y los atributos. Al abrirla: el ejemplo, la preview (el mismo `translate` y [css/preview.css](../css/preview.css) bajo un contenedor `.preview`) y el HTML resultante, con un botón de copiar.

Debajo, el día entero: el texto de `pages/page.gtml`, su preview y su HTML.

El playground es un textarea con ese mismo texto. Cada cambio vuelve a traducir y aplica las equivalencias de estilo por defecto. En estrecho, el texto queda arriba y la preview abajo.

## Comprobación

Con el servidor en marcha, en el navegador:

- `preview.html` muestra el día de pierna ya traducido, sin flash de etiquetas GTML.
- `index.html` lista las categorías genéricas y abre fichas como `muscle-group`, `headline` e `intake`.
- El playground refleja una edición, `rest` no se traga lo de después, y `weight="80px"` cambia el ancho. Comprueba también `bulk="1rem"`, `cut="1rem"`, `sweat="0.5"`, `stretch="2px"`, y los valores por defecto de `lean` y `bulky`.
- Una etiqueta desconocida se conserva y se ve en el HTML resultante.
