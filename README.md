# Vera · Madrid — web del restaurante

Sitio estático. Sin build, sin dependencias, sin `npm install`. Se abre haciendo doble clic en
`index.html` y se despliega copiando la carpeta a cualquier hosting (Netlify, Vercel, Hostinger,
un FTP de toda la vida).

```
index.html            La ficha completa: portada, casa, carta, bodega, sala, equipo,
                      voces, visita y reserva.
privacidad.html       Política de privacidad (RGPD / LOPDGDD)
cookies.html          Política de cookies (Consent Mode v2)
aviso-legal.html      Aviso legal (LSSI-CE)
assets/css/vera.css   Todo el sistema visual
assets/js/vera.js     Horario vivo, carta plegable, bodega arrastrable, cookies, formulario
assets/img/*          Fotografía (AVIF + WebP + JPG). PROVISIONAL: ver § 5
assets/art/favicon.svg  Icono de pestaña
PRODUCT.md            Verdad de producto: para quién es, qué promete, qué no se puede inventar
DESIGN.md             Sistema de diseño construido (tokens, componentes, motion)
```

---

## ⚠ Lo que hay que sustituir antes de publicar

Todo lo de esta lista es **contenido provisional**. Es verosímil, pero es ficción.

### 1. Datos de contacto y fiscales

| Dónde | Qué cambiar |
|---|---|
| `index.html` | Teléfono `910 00 00 00` (aparece en cabecera, panel móvil, visita, reserva, pie y JSON-LD) |
| `index.html` | Correos `reservas@veramadrid.es` y `hola@veramadrid.es` |
| `index.html` | Dirección `Calle del Espíritu Santo, 24 · 28004 Madrid` |
| `index.html` | Coordenadas `40.4265, -3.7036` (JSON-LD, meta `geo`, enlaces de Maps y plano SVG) |
| `index.html` | Dominio `https://www.veramadrid.es/` en `canonical`, Open Graph y JSON-LD |
| Las tres páginas legales | Todo lo marcado en amarillo con `[PENDIENTE: …]`: CIF, razón social, Registro Mercantil, licencia municipal, proveedores encargados del tratamiento |

### 2. Testimonios (sección 07 «Voces»)

Los cinco testimonios están **inventados**, tal como se pidió, como marcador de posición.
No corresponden a personas reales. En `index.html` están precedidos de un comentario
`⚠ CONTENIDO PROVISIONAL ⚠`.

Cuando haya reseñas reales:

1. Sustituye los cinco `<figure class="voz">` por las reseñas verificables.
2. **Sólo entonces** añade al JSON-LD del `<head>` el bloque `aggregateRating` y `review`.
   Ahora mismo está deliberadamente omitido: declarar reseñas inventadas como datos
   estructurados sería una afirmación falsa ante Google y ante quien lea el resultado.

### 3. Carta, bodega y equipo

Los platos, los precios, los productores de vino y las tres personas del equipo son
**inventados**. Los nombres de bodegas citados en la sección 04 son productores reales, pero
la afirmación de que Vera los sirve no lo es: cámbialos por la carta de vinos real.

Si cambias precios o platos, hay que tocarlos en **dos sitios**:
- el marcado visible de la sección 03, y
- el bloque `hasMenu` del JSON-LD en el `<head>`.

### 4. Horarios

El horario está en **tres sitios** y los tres tienen que coincidir:

1. `assets/js/vera.js` → constante `HORARIO` (minutos desde medianoche). Es la que calcula
   el indicador «Abierto / Cerrado» en vivo.
2. `index.html` → la tabla de la sección 08.
3. `index.html` → `openingHoursSpecification` del JSON-LD.

### 5. Fotografía — 🔴 LO MÁS URGENTE DE SUSTITUIR

La web lleva **25 fotografías de stock de Unsplash**, descargadas a `assets/img/`. Son fotos de
**otros restaurantes**. Sirven para enseñar el diseño terminado y para que el cliente vea cómo
va a quedar, pero **no se pueden publicar tal cual**: enseñar el comedor de otro local, o un
plato que no es el tuyo, engaña a quien está decidiendo dónde cenar. Es el punto que más daño
hace si se queda sin cambiar.

Licencia: Unsplash License (uso comercial libre, sin atribución obligatoria). No hay problema
legal; el problema es de honestidad con el comensal.

**Cómo sustituirlas.** La estructura ya está hecha: cada hueco es un `<picture>` con AVIF,
WebP y JPG, con `width`/`height` declarados y recorte de proporción fija. Sólo hay que
reemplazar los archivos manteniendo el nombre y la proporción:

| Archivo base | Proporción | Qué va ahí |
|---|---|---|
| `hero-mesa-560/1120` | 1:1 | Lámina de portada. Una mesa puesta, de noche |
| `comedor-800/1600` | 4:3 | El comedor lleno |
| `barra-600/1200` | 3:4 | La barra |
| `pausa-1400/2400` | 21:9 | Banda a sangre. La sala a última hora |
| `sala-banco-700/1400` | 4:3 | Galería |
| `sala-azulejo-560/1120` | 3:4 | Galería |
| `bodega-800/1600` | 4:3 | Banda del botellero |
| `oficio-cocina/bodega/sala-760` | 4:5 | Equipo |
| `p-*-800` (15 archivos) | 4:3 | Un plato por cada uno de la carta |
| `og-vera.jpg` | 1200×630 | Previsualización al compartir el enlace |

Genera cada una en los tres formatos (`.avif`, `.webp`, `.jpg`). Con
[Squoosh](https://squoosh.app) o `cwebp`/`avifenc` en local es cuestión de minutos. Si sólo
tienes JPG, borra las líneas `<source>` correspondientes y funcionará igual, más pesado.

**Sobre el equipo:** las tres fotos son de manos trabajando y de mesas montadas, no retratos.
Es deliberado: poner la cara de un desconocido bajo el nombre de una persona inventada es
peor que no poner cara. Cuando tengas retratos reales de tu equipo, cámbialas.

Todos los `<img>` bajo el primer pliegue llevan `loading="lazy"` y `decoding="async"`. El único
que no lo lleva es la lámina de portada, porque está sobre el pliegue y retrasarla penalizaría
el LCP.

### 6. Formulario de reserva

Por defecto **funciona sin backend**: valida, y al enviar abre el programa de correo con la
reserva ya redactada. Para conectarlo a un sistema real, pon la URL en `index.html`:

```html
<form class="formulario" data-formulario-reserva data-endpoint="https://tu-endpoint/reservas" …>
```

A partir de ahí envía un `POST` con JSON. Sirve cualquier cosa que acepte JSON: Formspree,
Covermanager, un webhook de n8n o un endpoint propio.

### 7. Analítica

El `<head>` de las cuatro páginas ya declara **Google Consent Mode v2** con los cuatro
parámetros en `denied`. Pega el snippet de GTM o GA4 justo debajo del comentario
`PENDIENTE DEL CLIENTE` en `index.html` (y en las legales si quieres medirlas). No hace falta
bloquearlo: respetará el estado `denied` hasta que la persona acepte.

Si al final **no** vas a usar medición ni publicidad, quita las categorías correspondientes del
aviso de cookies y las tablas 3.2 y 3.3 de `cookies.html`.

---

## Cumplimiento implementado

- **Consent Mode v2** con `ad_storage`, `ad_user_data`, `ad_personalization` y
  `analytics_storage` en `denied` por defecto, declarado antes de cualquier script de terceros,
  más `ads_data_redaction` y `url_passthrough`.
- **Aviso de cookies** con «Aceptar todo» y «Rechazar todo» de **prominencia idéntica** (mismo
  tamaño, color, peso y ancho mínimo), más un panel de personalización granular. La decisión se
  guarda 12 meses y se puede revocar desde el pie de cualquier página.
- **Honeypot** en el formulario: campo señuelo fuera del flujo visual, del orden de tabulación
  y del árbol de accesibilidad. Si llega relleno, la petición se descarta en silencio. Se suma
  una segunda trampa temporal: un envío en menos de tres segundos se descarta igual.
- **Consentimiento de datos de salud**: las alergias e intolerancias son categoría especial
  (art. 9 RGPD). La casilla de privacidad va desmarcada por defecto, y aparece una **segunda**
  casilla independiente —también desmarcada— sólo cuando de verdad se ha escrito algo en el
  campo de alergias. Junto a ella, la adenda de confidencialidad: quién lo lee, para qué,
  que no se usa para publicidad y que se borra a los 30 días.
- **Sin iframes de terceros.** El plano de «La visita» está dibujado en SVG: cero cookies,
  cero peticiones externas, cero coste de rendimiento.

## SEO técnico implementado

- Un único `<h1>` («Vera — bistró contemporáneo de barrio en Malasaña, Madrid»), `<h2>` por
  sección y `<h3>` anidados para grupos de carta, franjas horarias y áreas de sala.
- JSON-LD de tipo **`Restaurant`** (subtipo específico, no `LocalBusiness` genérico) con
  `name`, `description`, `url`, `telephone`, `address` desglosada en `PostalAddress`, `geo`,
  `openingHoursSpecification` por franjas, `servesCuisine`, `knowsAbout` con las nueve
  especialidades, `hasMenu` completo con precios, `amenityFeature`, `acceptsReservations` y
  `potentialAction` de tipo `ReserveAction`.
- Open Graph y Twitter Cards completos, con `og:image:alt` y dimensiones declaradas.
- Metadatos `geo.region`, `geo.position` e `ICBM` para búsqueda hiperlocal.

## Accesibilidad

Objetivo WCAG 2.1 nivel AA. Ratios de contraste verificados sobre los pares que se usan:

| Combinación | Ratio | Uso |
|---|---|---|
| Hueso `#F4EDE2` sobre burdeos `#4A121B` | 13,0:1 | Texto sobre el fondo de portada |
| Tinta `#17110F` sobre papel `#F4EDE2` | 13,9:1 | Cuerpo de texto |
| Tinta secundaria `#5A4A40` sobre papel | 7,3:1 | Etiquetas y datos |
| Hueso sobre verde botella `#1E3A2F` | 10,6:1 | Sección de bodega |
| Salvia `#BFD3C6` sobre verde botella | 7,9:1 | Texto secundario en bodega |
| Azafrán `#E8A33D` sobre burdeos | 7,0:1 | Estado «abierto», acentos |
| Tinta sobre azafrán | 8,7:1 | Texto de los botones primarios |

El azafrán **no se usa como texto sobre papel** (sólo llega a 2,7:1). Ahí el estado abierto se
marca en verde botella. Además: foco visible en todos los controles, objetivos táctiles de
48 px mínimo, espaciado en `rem` para que la web aguante el escalado de texto del sistema,
soporte de `prefers-reduced-motion`, `prefers-reduced-transparency` y `prefers-contrast: more`,
y la web es completamente utilizable **sin JavaScript** (la carta se muestra desplegada entera).

## Rendimiento

- Sin frameworks, sin bundler, sin librerías. Un CSS y un JS, ambos propios.
- El LCP es texto: el logotipo se pinta en el primer frame y **no tiene animación de entrada**.
- Sólo se animan `transform`, `opacity` y `clip-path`. La única excepción es el acordeón de la
  carta (`grid-template-rows`), que es la excepción sancionada para este patrón.
- Imágenes en **AVIF → WebP → JPG** por `<picture>`, con `srcset`/`sizes` y `width`/`height`
  declarados para no generar CLS. El AVIF pesa un 17 % menos que el JPG equivalente.
- Las 15 fotos de la carta sólo se descargan cuando se abre su plato: los paneles están
  plegados y las imágenes son `lazy`.
- El revelado de las láminas al hacer scroll usa `animation-timeline: view()`: es CSS puro,
  corre fuera del hilo principal y **no hay ni un solo listener de scroll**. Si el navegador
  no lo soporta, las fotos simplemente están visibles.

## Atajos de teclado

Cada sección tiene una dirección de dos cifras, visible en el índice. Teclear el número salta
a esa entrada y mueve también el foco, no sólo la vista. Dentro de la carta, las flechas
arriba y abajo recorren los platos.
