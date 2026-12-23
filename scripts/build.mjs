import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  renderHome,
  renderWebDesign,
  renderSolutionPage,
  renderBlogIndex,
  renderPost,
  renderPortfolio,
  renderCases,
  renderDabarCase,
  renderPricing,
  renderAbout,
  renderContact,
  renderCoursesHub,
  renderCourse,
  renderAdditionalServicesHub,
  renderAdditionalService,
  renderLegal,
  render404
} from '../src/render.mjs';
import { englishPages, languagePairs, renderEnglish } from '../src/english.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const load = async (name) => JSON.parse(await readFile(join(root, 'data', name), 'utf8'));

const [site, navigation, footerData, pages, posts, portfolio, testimonials, offerings] = await Promise.all([
  load('site.json'),
  load('navigation.json'),
  load('footer.json'),
  load('pages.json'),
  load('posts.json'),
  load('portfolio.json'),
  load('testimonials.json'),
  load('offerings.json')
]);

// Use new URLs when these assets change, even on caches that ignore query strings.
async function versionAsset(dir, name, extension) {
  const data = await readFile(join(root, 'assets', dir, `${name}.${extension}`));
  const digest = createHash('sha256').update(data).digest('hex').slice(0, 12);
  const file = `${name}.${digest}.${extension}`;
  await writeFile(join(root, 'assets', dir, file), data);
  return `/assets/${dir}/${file}`;
}
const [cssAsset, jsAsset] = await Promise.all([
  versionAsset('css', 'styles', 'css'),
  versionAsset('js', 'main', 'js')
]);
const ctx = { site: { ...site, whatsappUrl: `https://wa.me/${site.whatsappNumber}`, cssAsset, jsAsset, languagePairs }, navigation, footerData, pages, posts, portfolio, testimonials };

const legacyBlogRedirects = {
  'que-debe-tener-landing-page-para-captar-clientes': '/landing-pages/para-captar-clientes/',
  'como-vender-ebook-con-landing-page': '/landing-pages/para-autores-ebooks/',
  'landing-page-bilingue-cuando-es-necesaria': '/landing-pages/bilingues/',
  'informacion-para-contratar-landing-page': '/blog/cuanto-cuesta-crear-landing-page-profesional/',
  'landing-page-para-medicos-elementos-imprescindibles': '/landing-pages/para-medicos/',
  'cuanto-tarda-desarrollo-landing-page': '/blog/cuanto-cuesta-crear-landing-page-profesional/',
  'errores-que-landing-page-no-convierta': '/landing-pages/para-captar-clientes/',
  'como-crear-landing-page-para-vender-servicios': '/landing-pages/para-vender-servicios/',
  'landing-page-para-whatsapp-estructura-ejemplos': '/landing-pages/para-whatsapp/',
  'ejemplos-landing-pages-para-profesionales': '/blog/landing-page-o-pagina-web-cual-necesita-mi-negocio/'
};

function legacyRedirectHtml(fromPath, targetPath) {
  const english = fromPath.startsWith('/en/');
  const fromUrl = `${site.siteUrl}${fromPath}`;
  const targetUrl = `${site.siteUrl}${targetPath}`;
  return `<!doctype html>
<html lang="${english ? 'en' : 'es'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${english ? 'Updated resource' : 'Contenido actualizado'} | Edevis Raga</title>
<meta name="description" content="${english ? 'This article has been consolidated into an updated resource.' : 'Este artículo se integró en un recurso actualizado.'}">
<meta name="robots" content="noindex,follow"><link rel="canonical" href="${targetUrl}"><meta http-equiv="refresh" content="0;url=${targetPath}">
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'WebPage',url:fromUrl,isPartOf:{'@id':`${site.siteUrl}/#website`}})}</script>
</head><body><main><h1>${english ? 'This resource has moved' : 'Este contenido cambió de ubicación'}</h1><p><a href="${targetPath}">${english ? 'Open the updated page' : 'Ir al contenido actualizado'}</a></p></main></body></html>`;
}

function relativePrefix(path) {
  if (path === '/' || path.endsWith('.html')) return path === '/' ? './' : './';
  const depth = path.split('/').filter(Boolean).length;
  return '../'.repeat(depth);
}

function makeLocalPathsRelative(html, path) {
  const prefix = relativePrefix(path);
  const convert = (value) => {
    if (!value.startsWith('/')) return value;
    if (value === '/') return prefix;
    return prefix + value.slice(1);
  };
  return html
    .replace(/(href|src|action)="(\/[^"]*)"/g, (_, attr, value) => `${attr}="${convert(value)}"`)
    .replace(/(content="0;url=)(\/[^"]*)"/g, (_, start, value) => `${start}${convert(value)}"`);
}

const currentMarkup = new Map();
async function writeRoute(path, html) {
  currentMarkup.set(path, html);
  const destination = path === '/'
    ? join(root, 'index.html')
    : path.endsWith('.html')
      ? join(root, path.slice(1))
      : join(root, path.slice(1), 'index.html');
  await mkdir(dirname(destination), { recursive: true });
  await writeFile(destination, makeLocalPathsRelative(html, path), 'utf8');
}

await writeRoute('/', renderHome(ctx));
await writeRoute('/diseno-web/', renderWebDesign(ctx));
for (const page of pages) await writeRoute(page.path, renderSolutionPage(ctx, page));
await writeRoute('/precios-landing-page/', renderPricing(ctx));
await writeRoute('/portafolio/', renderPortfolio(ctx));
await writeRoute('/casos-de-exito/', renderCases(ctx));
await writeRoute('/casos-de-exito/dabar-landing-page-ebooks/', renderDabarCase(ctx));
await writeRoute('/sobre-mi/', renderAbout(ctx));
await writeRoute('/contacto/', renderContact(ctx));
await writeRoute('/cursos-gratis/', renderCoursesHub(ctx, offerings.courses));
for (const course of offerings.courses) await writeRoute(`/cursos-gratis/${course.slug}/`, renderCourse(ctx, course));
await writeRoute('/servicios-adicionales/', renderAdditionalServicesHub(ctx, offerings.services));
for (const service of offerings.services) await writeRoute(`/servicios-adicionales/${service.slug}/`, renderAdditionalService(ctx, service));
await writeRoute('/blog/', renderBlogIndex(ctx));
for (const post of posts) await writeRoute(`/blog/${post.slug}/`, renderPost(ctx, post));
for (const [slug, target] of Object.entries(legacyBlogRedirects)) {
  const source = `/blog/${slug}/`;
  await writeRoute(source, legacyRedirectHtml(source, target));
}
const englishLegacy = '/en/blog/what-makes-a-landing-page-convert/';
await writeRoute(englishLegacy, legacyRedirectHtml(englishLegacy, '/en/landing-page-design/lead-generation/'));
await writeRoute('/politica-de-privacidad/', renderLegal(ctx, 'privacy'));
await writeRoute('/terminos-de-servicio/', renderLegal(ctx, 'terms'));
await writeRoute('/404.html', render404(ctx));
const englishCopy = await load('en/mirror-copy.json');
for (const page of englishPages) {
  await writeRoute(page.path, renderEnglish(page, ctx.site, posts, currentMarkup.get(page.es), englishCopy));
}

const routePaths = [
  '/',
  '/diseno-web/',
  ...pages.map((page) => page.path),
  '/precios-landing-page/',
  '/portafolio/',
  '/casos-de-exito/',
  '/casos-de-exito/dabar-landing-page-ebooks/',
  '/sobre-mi/',
  '/contacto/',
  '/cursos-gratis/',
  ...offerings.courses.map((course) => `/cursos-gratis/${course.slug}/`),
  '/servicios-adicionales/',
  ...offerings.services.map((service) => `/servicios-adicionales/${service.slug}/`),
  '/blog/',
  ...posts.map((post) => `/blog/${post.slug}/`),
  '/politica-de-privacidad/',
  '/terminos-de-servicio/'
];

const mappedSpanish = englishPages.map(p => p.es).filter(Boolean);
if (new Set(mappedSpanish).size !== mappedSpanish.length || routePaths.some(path => !mappedSpanish.includes(path)) || mappedSpanish.some(path => !routePaths.includes(path))) {
  throw new Error('English equivalents must cover each indexable Spanish page exactly once.');
}
const allRoutes = [...routePaths, ...englishPages.map(p => p.path)];
if (new Set(allRoutes).size !== allRoutes.length) throw new Error('Duplicate English or Spanish routes.');
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allRoutes.map((path) => `  <url><loc>${site.siteUrl}${path}</loc></url>`).join('\n')}
</urlset>\n`;
await writeFile(join(root, 'sitemap.xml'), sitemap, 'utf8');

await writeFile(join(root, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site.siteUrl}/sitemap.xml\n`, 'utf8');

const manifest = {
  name: 'Edevis Raga — Desarrollo Web, Marca y Marketing',
  short_name: 'Edevis Raga',
  start_url: './',
  display: 'standalone',
  background_color: '#ffffff',
  theme_color: '#7407b8',
  lang: 'es',
  icons: [{ src: 'assets/images/favicon.png', sizes: '64x64', type: 'image/png' }]
};
await writeFile(join(root, 'manifest.webmanifest'), JSON.stringify(manifest, null, 2), 'utf8');

console.log(`Sitio generado: ${routePaths.length} URLs en español y ${englishPages.length} en inglés.`);

await writeFile(join(root, 'en', 'manifest.webmanifest'), JSON.stringify({
  ...manifest,
  name: 'Edevis Raga — Web Design and Landing Pages',
  lang: 'en',
  icons: [{...manifest.icons[0], src:'../assets/images/favicon.png'}]
}, null, 2) + '\n', 'utf8');
