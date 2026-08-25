# Design — Vera

Sistema tal y como está construido en `assets/css/vera.css` e `index.html`.
Descrito desde el código, no desde la intención. Semilla de dirección: `f9006cae`.

## El mundo: LA FICHA

La web es **la entrada de Vera en una guía gastronómica** que Vera publica sobre sí misma.
Es el formato que esta audiencia ya lee cuando decide dónde comer, y de ahí sale todo lo demás:
reglas en vez de tarjetas, datos etiquetados en vez de adjetivos, direcciones numéricas en vez
de un menú de marketing, y un veredicto en cursiva donde otra web pondría un eslogan.

Lo que rechaza: el héroe fotográfico oscuro a sangre con wordmark serif centrado, botón
«RESERVAR» en outline y galón de scroll, seguido de «Nuestra historia» a dos columnas,
acordeón de carta, carrusel de testimonios y mapa incrustado.

Reglas del mundo que hay que respetar al añadir cualquier cosa:

1. **Filete, no caja.** Los grupos se separan con reglas horizontales de 1 px (interna) o 3 px
   (cabecera de sección). No se crean tarjetas nuevas. Las cuatro superficies que sí son tarjeta
   —la ficha, la hoja de reserva, la etiqueta de vino y la voz— ya existen; no hace falta una quinta.
2. **Nada de esquinas redondeadas.** `border-radius: 0` en todo el sitio, controles incluidos.
3. **Cada dato lleva su etiqueta condensada.** Si hay una cifra, encima va su clave en `.dato`.
4. **Las cifras son tabulares.** `font-variant-numeric: tabular-nums` en precios, horarios y datos.
5. **Los números de sección son direcciones reales**, no adorno: se teclean para navegar.

## Color

Estrategia: **comprometida**. El burdeos ocupa el fondo, no el acento; el papel hueso es la
tarjeta que flota sobre él. El azafrán está reservado y no se gasta en decoración.

| Token | Valor | Papel en el sistema |
|---|---|---|
| `--oxblood` | `#4A121B` | Fondo de portada y de la sección 08 |
| `--oxblood-deep` | `#350C13` | Barra fija, sección 09, pie, aviso de cookies |
| `--oxblood-lift` | `#5C1A24` | Pulgar de la barra de scroll |
| `--paper` | `#F4EDE2` | Ground de lectura y de todas las tarjetas |
| `--paper-2` | `#EAE0D1` | Ground alterno (secciones 03 y 06) |
| `--ink` | `#17110F` | Texto sobre papel |
| `--ink-2` | `#5A4A40` | Etiquetas y texto secundario sobre papel |
| `--bottle` | `#1E3A2F` | Sección 04, foco sobre papel, estado abierto sobre papel |
| `--sage` | `#BFD3C6` | Texto secundario sobre verde |
| `--bone-2` | `#D9C4B4` | Texto secundario sobre burdeos |
| `--saffron` | `#E8A33D` | **Reservado**: acción primaria, estado abierto, día de hoy, foco sobre oscuro |
| `--saffron-deep` | `#C9812A` | Sólo filetes sobre azafrán |

**Regla dura:** el azafrán nunca es texto sobre papel (2,7:1). Sobre papel, el estado abierto
va en verde botella. Todos los ratios verificados están en `README.md § Accesibilidad`.

### Superficies

El color no se aplica por elemento sino por región, con `data-surface` en la sección:
`paper`, `paper-2`, `oxblood`, `oxblood-deep`, `bottle`. Cada valor redefine `--bg`, `--fg`,
`--fg-2`, `--rule`, `--rule-strong`, `--focus` y `--card`. **Cualquier componente nuevo debe
leer esas variables**, nunca los colores literales: así funciona en las cinco superficies sin
tocarlo. Las tarjetas de papel dentro de una región oscura reimplantan el juego claro en local.

## Tipografía

Dos fuentes variables de la misma fundición (Omnibus-Type, Buenos Aires), ambas pensadas para
componer español.

- **Archivo** (`--font-display`), ejes `wdth 62–125` y `wght 100–900`. El eje de anchura es la
  razón de la elección: la gramática de guía necesita una voz expandida a escala de cartel y otra
  condensada para los datos, y salen de la misma familia, así que se leen como un solo sistema.
- **Faustina** (`--font-text`), `wght 300–800` con cursiva. Lectura, veredictos y notas.

| Rol | Clase | Ajuste |
|---|---|---|
| Logotipo | `.logotipo` | `clamp(4.25rem, 19vw, 9.5rem)`, `wdth 112 / wght 900`, tracking `-.035em` |
| Título de sección | `.titulo-seccion` | `clamp(1.875rem, …, 3.5rem)`, `wdth 104 / wght 800`, versales |
| Subtítulo | `.subtitulo` | `wdth 88 / wght 700`, versales, tracking `.06em` |
| Dato / etiqueta | `.dato` | `.75rem`, `wdth 76 / wght 600`, tracking `.13em`, versales |
| Veredicto | `.veredicto` | Faustina cursiva, `clamp(1.1875rem, …, 1.75rem)`, interlineado 1.36 |
| Cuerpo | `body` | Faustina `clamp(1.0625rem, …, 1.1875rem)`, interlineado 1.62, medida 63ch |

El tracking es específico por tamaño: negativo en el logotipo y los títulos, cero en el cuerpo,
muy abierto en las etiquetas pequeñas. Nunca un solo valor para todo.

Toda la escala de espacio va en `rem` (`--s1`…`--s10`) para que la página aguante el escalado
de texto del sistema operativo sin romperse.

## Fotografía

La fotografía es el material principal, y entra siempre en la gramática de la guía: **lámina
enmarcada, con su pie a dos columnas y su número romano correlativo** (Lám. I a Lám. VIII).
Nunca una foto suelta a sangre sin pie, salvo la banda del pase, que es la excepción declarada.

- Una sola pieza para todas: `picture` es el marco (borde de 1 px, `overflow: hidden`) e `img`
  se mueve dentro. Eso permite recortar, revelar y escalar sin tocar el marco.
- Proporciones fijas por sitio (1:1 portada, 4:3 salas y platos, 3:4 verticales, 4:5 equipo,
  21:9 banda, 16:5 botellero), con `aspect-ratio` + `object-fit: cover`. Cambiar una foto no
  mueve el layout.
- Entrega `AVIF → WebP → JPG` vía `<picture>`, con `srcset`/`sizes`.
- **El equipo se fotografía por el oficio, no por la cara**: manos emplatando, el vino cayendo,
  la mesa montada. Poner el retrato de un desconocido bajo un nombre inventado sería peor que
  no poner ninguno.

## Movimiento

**Dos gramáticas, y sólo dos.**

**1 · El pase de impresión (portada).** La ficha entra con `translateY(10px) scale(.988)` y,
alrededor de un logotipo que se pinta en el primer frame y nunca se anima, las reglas se
dibujan con `scaleX(0→1)` y las filas se imprimen con `clip-path: inset(0 100% 0 0 → 0)`,
escalonadas 42 ms. El logotipo no se anima a propósito: es el LCP.

**2 · El revelado de las láminas (scroll).** Cada fotografía se imprime de arriba abajo al
entrar en pantalla —`clip-path: inset(0 0 100% 0 → 0)`— mientras la imagen se asienta desde
`scale(1.09)`. Es la misma idea de «esto se está imprimiendo» del pase, aplicada a un único
tipo de elemento, igual que todos los botones se pulsan igual. Va con
`animation-timeline: view()`: CSS puro, fuera del hilo principal, **cero listeners de scroll**,
y con el contenido visible si el navegador no lo soporta.

Nada más se anima al hacer scroll. Ni títulos, ni párrafos, ni secciones.

El hover de foto usa la propiedad independiente `scale` en vez de `transform`, precisamente
para componerse con el revelado en lugar de pelearse con él.

| Curva | Valor | Uso |
|---|---|---|
| `--ease-out` | `cubic-bezier(.23, 1, .32, 1)` | Entradas, salidas, casi todo |
| `--ease-in-out` | `cubic-bezier(.77, 0, .175, 1)` | Movimiento en pantalla |
| `--ease-drawer` | `cubic-bezier(.32, .72, 0, 1)` | Panel de índice, aviso de cookies, botón flotante |

| Duración | Valor | Uso |
|---|---|---|
| `--dur-press` | 140 ms | `:active` de botones (`scale(.97)`) |
| `--dur-micro` | 180 ms | Hover, color, estado |
| `--dur-panel` | 260 ms | Acordeón de la carta, borde de scroll |
| `--dur-sheet` | 380 ms | Paneles que entran desde un borde |

Reglas: sólo se anima `transform`, `opacity` y `clip-path`; la única excepción es
`grid-template-rows: 0fr → 1fr` del acordeón de la carta. Todo hover va tras
`@media (hover: hover) and (pointer: fine)`. Los paneles entran y salen por el mismo borde.
`prefers-reduced-motion` elimina el movimiento pero nunca oculta contenido.

## Componentes

- **`.btn`** — bloque rectangular, Archivo condensado en versales, mínimo 3 rem de alto.
  Variantes `--solido` (azafrán), `--tinta`, `--fantasma`, `--par` (los dos del aviso de cookies,
  de prominencia idéntica), más `--bloque` y `--grande`. **Los estados cambian de material:** en
  hover aparece un rayado impreso a 45° bajo el color, no un simple cambio de tinte.
- **`.simbolos` / `.simbolo`** — la banda de seis símbolos de la ficha. 2, 3 o 6 columnas (nunca
  un divisor que deje huérfano al sexto), con `subgrid` para que icono, valor y clave compartan
  línea de base entre celdas.
- **`.plato`** — la fila de carta. Exactamente uno está «de cara» por grupo: se expande con su
  descripción y su tabla de datos mientras los demás quedan en lomo fino. Guía de puntos entre
  nombre y precio a partir de 44 rem. Sin JavaScript la carta se muestra entera.
- **`.etiqueta`** — la ficha de vino del raíl horizontal. `grid-template-rows: auto auto auto 1fr auto`
  para que los precios queden a la misma altura en todas.
- **`.tabla-datos`** — clave condensada a la izquierda, valor en Faustina a la derecha, filete
  bajo cada fila. En raíles estrechos se apila.
- **`.estado`** — el indicador vivo. Se calcula al cargar contra `HORARIO` en hora de Madrid y se
  refresca cada minuto. Variante `--tinta` sobre papel y texto corto en la barra fija en móvil.
- **Iconografía propia**: sprite `<symbol>` en línea, `viewBox` 24×24, trazo 1.6 (1.8 en el
  tamaño pequeño), sin relleno, extremos redondeados. Un solo grosor en todo el sitio. Ningún
  emoji ni glifo Unicode haciendo de icono.
- **Grabados**: seis SVG de línea en `assets/art/`, marco doble, tramas de rayado por `<pattern>`.
  Son marcadores de posición con las proporciones exactas de la foto final; no fingen ser fotos.

## Superficies del navegador

Nada se queda en el ajuste por defecto: `::selection` en azafrán sobre tinta, `caret-color` en
burdeos, barra de scroll en burdeos sobre burdeos profundo (`scrollbar-color` y `::-webkit-scrollbar`),
anillo de foco de 2 px con `outline-offset: 3px` que cambia de color según la superficie,
`text-underline-offset: .22em` con el subrayado engrosándose en hover, y cifras tabulares.

## Adaptación

Puntos de ruptura reales (mobile-first, en `rem`): **26** (símbolos a 3 columnas),
**30** (acciones de la ficha en fila), **34** (formulario a 2 columnas, índice a icono),
**44** (guía de puntos y panel de plato a 2 columnas), **48** (láminas, galería, equipo,
estado largo en la barra), **56** (ficha a 2 columnas con lámina, símbolos a 6),
**60/62** (visita a 2 columnas, índice completo en la barra), **66** (reserva a 2 columnas).

`--shell: 84rem`, `--gutter: clamp(1.125rem, 4vw, 3.5rem)`, `--masthead-h: 3.75rem`.

También se atiende `prefers-reduced-transparency` (la barra fija pierde el desenfoque),
`prefers-contrast: more` (filetes más marcados, bordes de 2 px) y `@media print`
(se despliega la carta entera y desaparece toda la chrome).
