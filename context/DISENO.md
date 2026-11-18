<!-- PENDING-REVIEW -->
# Diseño de GTML

La interfaz es clara y suave: fondo casi blanco, violeta `#4832a8` y poco contraste duro. Nada de bordes negros ni bloques afilados. El volumen se insinúa con sombra, no con grosor.

## Color

| Token | Valor | Uso |
|---|---|---|
| `--paper` | `#f6f5fb` | Fondo de la página |
| `--surface` | `#ffffff` | Tarjetas, vista previa, campos |
| `--violet` | `#4832a8` | Títulos de día, enlaces, botón de serie, acento |
| `--violet-soft` | `#ece8f7` | Marcas y el formulario |
| `--ink` | `#2c2644` | Texto |
| `--muted` | `#6e6888` | Texto secundario |
| `--line` | `rgba(72, 50, 168, 0.14)` | Rayas de recepción y ducha |

El violeta lleva el acento. El resto se queda en blanco y en un gris con tinte violeta, para que la página no canse.

## Tipo

La interfaz usa [Outfit](https://fonts.google.com/specimen/Outfit), pesos 400 en el texto, 560–600 en títulos y botones.

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@100..900&family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap" rel="stylesheet">
```

Poppins viaja en la misma hoja y no se usa. El código GTML y el HTML resultante siguen en una monoespaciada, para que las etiquetas se lean en columna.

## Forma

- Tarjetas, vista previa y el editor: radio `--radius` (16px).
- Botones, series y campos: radio `--radius-sm` (12px).
- La marca `<pr>` usa 6px, suficiente para un subrayado suave.

## Volumen

Neomorfismo muy bajo. La luz viene de arriba a la izquierda.

- Superficie elevada (`--shadow`): ficha, serie, vista previa. Sombra violeta al 8% y un reflejo blanco al otro lado.
- Superficie hundida (`--shadow-inset`): el código y los campos.
- Botón de la interfaz: el mismo papel de fondo, sombra corta. Al pulsarlo, la sombra pasa a ser interior.
- Botón de serie (`exercise`): violeta sólido y una sombra un poco más presente, para que se distinga sin gritar.

No hay bordes de 1px negros. Donde hace falta separar, se usa `--line`.

## Dónde está

- [css/preview.css](../css/preview.css) guarda los tokens y el aspecto de las etiquetas ya traducidas.
- [index.html](../index.html) es la cheat sheet: fichas, código y botones.
- [editor.html](../editor.html) son dos paneles flotando, con hueco entre ellos, no un corte de lado a lado.
- [preview.html](../preview.html) es la página del día, sobre `--paper` y con Outfit.
