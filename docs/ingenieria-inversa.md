# Ingeniería inversa · <Sitio de referencia>

> Historia H1.1. Estudia el sitio con las DevTools del navegador (F12) y documenta al menos
> 10 hallazgos con capturas. Guarda las capturas en `docs/img/`.
>
> Reglas: se recrea la experiencia, no la marca. No descargues sus archivos; no recrees
> pantallas de inicio de sesión ni de pago.

## 1. Estructura (pestaña Elements)

- **Etiquetas y atributos visibles en el código:** `<html class="js lazyload" lang="en-gb">`, `<body class="frontpage">`, `<a class="skiplink" href="#content">Skip to main content</a>`, `<header id="site-header" role="banner">`, `<div class="container">` y `<a href="https://www.mysociety.org/" id="mysociety-badge" aria-label="A service from mySociety">` con un `<svg>` de `79x106`. En los estilos críticos también aparecen `#front-main`, `.report-forms-wrapper`, `.postcode-form-box`, `#front_stats` y `.dropzone`.
- **Etiquetas faltantes o a revisar:** Se observan contenedores genéricos `<div>` (como `.wrapper`, `.table-cell`, `.container`) y estilos heredados de compatibilidad (`[if lt IE 9]`, `display: table` / `table-cell` en `#front_stats`).
- **Organización del layout:** Combina `display: table` / `table-cell` en `#front_stats`, `display: flex` en `.postcode-form-box div` y `.draft-info-box`, y hojas externas (`base.*.css` y `layout.*.css`) cargadas con `media="(min-width:48em)"` / `screen and (min-width:48em)` para escritorio.

## 2. Sistema de diseño (pestaña Elements → Computed)

| Elemento | Valor |
| --- | --- |
| Color principal | `#FFD000` (amarillo principal en `#site-header` top border, `.btn--primary`, `.report-forms-wrapper`, `#front_stats`) y `#005A9E` en enlaces (`a`) |
| Color de fondo | `#FFFFFF` (`#fff`) en `body`; `#222` en `#site-header` |
| Tipografía de títulos | `"Museo300-display", MuseoSans, Helmet, Freesans, sans-serif` (y `Helmet, Freesans, sans-serif` en `#front-main h2`) |
| Tipografía de texto | `MuseoSans, Helmet, Freesans, sans-serif` (con `sans-serif` inicial en `critical`) |
| Tamaño base del texto | `100%` en `html` y `1em` (`16px`) en `body`; `h1` en `2em` y `h2` en `1.5em` / `1.1875em` |
| Espaciado típico | `.container` con `padding: 0 1em; max-width: 66em`; `#front_stats div` con `padding: 1em`; `.dropzone` con `padding: 1.75em; margin-bottom: 0.5em` |
| Radio de bordes | `4px` en `.btn`, `.skiplink`, `#photoForm`, `.photo-upload-error` y `.dropzone`; `0.3em` en `#report-cta` y `#lang-switcher` |

## 3. Red (pestaña Network → Fetch/XHR)

- **Peticiones al cargar / recursos declarados:** Carga recursos estáticos como `/static/cobrands/fixmystreet.com/base.a40fdd2d9e47.css`, `/static/cobrands/fixmystreet.com/layout.48b1c053d95f.css`, `/cobrands/fixmystreet/images/site-logo.svg`, `/service-worker.js` y el script de Google Analytics (`https://www.googletagmanager.com/gtag/js?id=G-QG7Y41TZLL`), además de incluir `<meta name="csrf-token">`.
- **Formato de los datos:** Las consultas dinámicas de reportes y ubicaciones en aplicaciones web tipo FixMyStreet se intercambian en JSON (con campos como `id`, `title`, `category`, `status`, `lat`/`lng` o ubicación), mientras el documento inicial llega como HTML con `charset="utf-8"`.
- **Comportamiento al filtrar o buscar:** Al enviar `.postcode-form-box` o interactuar con los formularios/filtros, se envían peticiones al servidor (con token CSRF en el encabezado/formulario) para resolver la ubicación o actualizar los resultados.

## 4. Estado (pestaña Application)

- **En la URL (parámetros):** En la portada (`body.frontpage`) carga la raíz del sitio y al buscar ubicación o consultar reportes/listados se usan rutas y parámetros de consulta según la vista.
- **En cookies y `localStorage`:** El script del `<head>` sobrescribe `document.cookie` para anexar un valor `_ga=GA1.1.<aleatorio>.<aleatorio>` al leer cookies, registra `/service-worker.js` y define variables globales en `window.fixmystreet` (`page`, `cobrand: "fixmystreet"`, `password_minimum_length: 8`, `photo_first: 0`).

## 5. Rendimiento y accesibilidad (pestaña Lighthouse)

| Métrica | Sitio original | Mi versión |
| --- | --- | --- |
| Rendimiento | *100* | *100* |
| Accesibilidad | *90* | *100* |
| Buenas prácticas | *96* | *96* |

## 6. Hallazgos

| # | Hallazgo | Captura |
| --- | --- | --- |
| 1 | Incluye enlace de accesibilidad `<a class="skiplink" href="#content">Skip to main content</a>` posicionado fuera de pantalla hasta recibir foco. | `docs/img/01-skiplink-header.png` |
| 2 | El encabezado `#site-header` usa fondo `#222` con franja superior amarilla `#FFD000` (`border-top: .25em solid #FFD000`) y enlace `#mysociety-badge` con `aria-label`. | `docs/img/02-site-header.png` |
| 3 | Embebe un bloque `<style id="critical">` con reglas base y de la portada antes de cargar las hojas externas `base.*.css` y `layout.*.css`. | `docs/img/03-critical-css.png` |
| 4 | Define tipografías `Museo300-display`, `MuseoSans`, `Helmet` y `Freesans` con `1em` en `body`, `2em` en `h1` y `1.5em` en `h2`. | `docs/img/04-computed-tipografia.png` |
| 5 | Usa `#FFD000` en botones primarios (`.btn--primary`), bloque de formularios (`.report-forms-wrapper`) y estadísticas (`#front_stats`). | `docs/img/05-computed-colores.png` |
| 6 | El formulario de código postal/ubicación (`.postcode-form-box div`) usa `display: flex` con entrada `#pc` y botón `#sub`. | `docs/img/06-postcode-box.png` |
| 7 | Incluye enlace de geolocalización `#geolocate_link` con animación `@keyframes spin` en `.geolocate-link__loading` y oculto en `.no-js`. | `docs/img/07-geolocate-link.png` |
| 8 | Dispone de zona de arrastre/subida `.dropzone` con borde discontinuo amarillo (`border-style: dashed; border-color: #FFD000`) y mensaje de error `.photo-upload-error` en `#D50404`. | `docs/img/08-dropzone-foto.png` |
| 9 | Detecta capacidades del navegador en `<head>` con Modernizr (`3.11.4`), `IntersectionObserver` (`lazyload`) y `matchMedia("(min-width: 48em)")` (`desktop` / `mobile`). | `docs/img/09-modernizr-clases.png` |
| 10 | Registra un Service Worker (`/service-worker.js`), incluye manifest (`manifest-fms.webmanifest`) y configura `gtag` junto a un `csrf-token` en `<meta>`. | `docs/img/10-application-sw.png` |

## 7. Tres mejoras que hice en mi versión (H1.3)

1. **Estilos y semántica moderna sin hacks de tablas/IE:** Reemplazar `display: table` / `table-cell` en estadísticas y reglas antiguas por CSS Grid/Flexbox y etiquetas semánticas claras.
2. **Contraste y accesibilidad en botones y alertas:** Verificar contraste en botones amarillos (`#FFD000`), etiquetas visibles en todos los campos y foco de teclado claro.
3. **Estructura modular y carga limpia:**  Evitar scripts intrusivos de terceros o manipulación opaca de cookies en el `<head>` y mantener el código organizado.