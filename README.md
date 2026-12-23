# Edevis Raga — Marca personal y servicios digitales

Sitio estático 2026 orientado a marca personal, rendimiento y lectura cómoda. Mantiene una arquitectura ligera en HTML, CSS y JavaScript sin frameworks frontend ni fuentes externas pesadas.

## Identidad visual

- Fondo principal: `#ffffff`
- Color primario: `#7407b8`
- Color secundario: `#ffbf13`
- Tipografía base de lectura: `20px`
- Menú y botones con peso regular, evitando el uso excesivo de negritas.

## Navegación

La navegación principal incluye:

- Inicio
- Sobre mí
- Servicios
- Proyectos
- Servicios Adicionales
  - Diseño Gráfico
  - Anuncios Ads
  - Publicidad Digital
  - Music Manager
- Blog
- Hablemos

## Portafolio

Los proyectos con presencia pública incluyen enlaces directos:

- DABAR: `https://linktr.ee/dabar_ministerio`
- Makrisystem: `https://makrisystem.com/`
- Futura 104.7 FM: `https://futurafm.gob.ve/`
- Vida Activa: `https://vidaactiva.click/`

El caso de éxito de DABAR mantiene el enlace al proyecto y su página interna de caso.

## Contenido editable

- `data/site.json`: identidad, contacto, redes, Analytics y datos globales.
- `data/navigation.json`: navegación principal y dropdowns.
- `data/footer.json`: contenido del footer.
- `data/pages.json`: páginas SEO de landing pages.
- `data/posts.json`: guías activas y sus contenidos.
- `data/portfolio.json`: proyectos y enlaces externos.
- `data/offerings.json`: servicios adicionales.
- `data/testimonials.json`: testimonios.

## Guías y SEO

Inicio conduce a dos servicios principales, proyectos y cotización. Las guías de comparación y presupuestos tienen un objetivo distinto de las páginas de contratación. Las URLs antiguas se mantienen con un salto HTML inmediato y canónica al recurso equivalente; la salida estática no emite un HTTP 301. En un alojamiento con redirecciones de servidor, se deben aplicar los destinos que define `scripts/build.mjs` y verificar el código HTTP antes de publicar.

## Generar y validar

```bash
npm run build
npm run check
```

El generador convierte las rutas internas a rutas relativas. Esto permite probar el proyecto dentro de una subcarpeta como:

```text
http://localhost/edevis/
```

sin perder CSS, JavaScript, imágenes o navegación, y también funciona publicado en la raíz de `edevisraga.com`.

## Publicación

1. Sube el contenido de esta carpeta a la raíz del hosting o repositorio.
2. Conserva `CNAME` si utilizas GitHub Pages.
3. Publica el sitio.
4. Revisa `sitemap.xml` en Google Search Console después de cambios de URLs o contenido.

Las seis URLs de cursos (español e inglés) se retiraron del sitio y del sitemap. No se redirigen a un servicio comercial porque no responde a la misma intención. El contenido anterior sigue recuperable desde el historial de Git.

## English version

Spanish URLs remain at the root. English pages are under `/en/`.
Paired pages share their component markup with Spanish. Translated body copy is
in `data/en/mirror-copy.json`; English SEO descriptions and routes are in
`data/en/`. The web design service at `/diseno-web/` is paired with `/en/web-design/`.
When Spanish copy changes, add the new English translation to the catalog.
The build rejects missing translations and the checker compares visual structure
for every paired route, including the shared icons and image assets.
The English route inventory names each Spanish counterpart explicitly.
The build adds reciprocal language tags to matched pages and adds both versions
to the sitemap. The shared shell emits localized page, breadcrumb and service markup. The pricing offer expresses a starting price, not a flat fee.
Run `npm run build` and `npm run check` before publishing.
