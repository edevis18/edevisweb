import { readFile, readdir, stat } from 'node:fs/promises';
import { join, relative, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';
import { englishPages, languagePairs } from '../src/english.mjs';
import { mainBody } from '../src/localize-body.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const htmlFiles = [];

async function walk(dir) {
  for (const entry of await readdir(dir)) {
    if (['node_modules', '.git'].includes(entry)) continue;
    const full = join(dir, entry);
    const info = await stat(full);
    if (info.isDirectory()) await walk(full);
    else if (entry.endsWith('.html') && !entry.startsWith('google')) htmlFiles.push(full);
  }
}

await walk(root);

for (const file of htmlFiles) {
  const html = await readFile(file, 'utf8');
  const label = relative(root, file);
  const required = ['<title>', 'meta name="description"', 'rel="canonical"', '<h1', 'application/ld+json'];
  for (const item of required) if (!html.includes(item)) errors.push(`${label}: falta ${item}`);
  const h1Count = (html.match(/<h1\b/g) || []).length;
  if (h1Count !== 1) errors.push(`${label}: contiene ${h1Count} H1`);
  if (html.includes('cdn.tailwindcss.com')) errors.push(`${label}: utiliza Tailwind CDN`);
  if (html.includes('AI Arbitrage Bot')) errors.push(`${label}: conserva contenido ajeno`);

  const refs = [...html.matchAll(/(?:href|src|action)="([^"]+)"/g)].map((match) => match[1]);
  for (const ref of refs) {
    if (/^(?:https?:|mailto:|tel:|data:|#)/i.test(ref)) continue;
    const clean = ref.split('#')[0].split('?')[0];
    if (!clean) continue;
    const base = clean.startsWith('/') ? join(root, clean.slice(1)) : resolve(dirname(file), clean);
    const target = extname(clean) ? base : join(base, 'index.html');
    try { await stat(target); } catch { errors.push(`${label}: referencia inexistente ${ref}`); }
  }
}

const requiredFiles = [
  'index.html', 'sitemap.xml', 'robots.txt', '404.html', 'CNAME',
  'assets/css/styles.css', 'assets/js/main.js', 'data/site.json'
];
for (const item of requiredFiles) {
  try { await stat(join(root, item)); } catch { errors.push(`Falta archivo requerido: ${item}`); }
}

// The sitemap and generated HTML must agree about what Google should index.
const { siteUrl } = JSON.parse(await readFile(join(root, 'data/site.json'), 'utf8'));
const sitemap = await readFile(join(root, 'sitemap.xml'), 'utf8');
const indexed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((entry) => entry[1]);
const indexedSet = new Set(indexed);
if (!indexed.length) errors.push('El sitemap no contiene URLs');
if (indexed.length !== indexedSet.size) errors.push('El sitemap contiene URLs duplicadas');

const indexableHtml = new Set();
for (const file of htmlFiles) {
  const html = await readFile(file, 'utf8');
  const path = '/' + relative(root, file).split('\\').join('/').replace(/(^|\/)index\.html$/, '$1');
  const url = new URL(path, siteUrl).href;
  const canonicals = [...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map((m) => m[1]);
  const robots = html.match(/<meta name="robots" content="([^"]+)"/)?.[1] || '';
  const redirect = html.match(/<meta http-equiv="refresh" content="0;url=([^"]+)"/)?.[1];

  if (canonicals.length !== 1) errors.push(`${path}: se esperaba una sola URL canónica`);
  if (redirect) {
    const target = new URL(redirect, url).href;
    if (!indexedSet.has(target)) errors.push(`${path}: redirección a destino ausente del sitemap: ${target}`);
    if (target === url || canonicals[0] !== target) errors.push(`${path}: redirección circular o canónica inconsistente`);
    if (indexedSet.has(url)) errors.push(`${path}: una redirección no debe estar en el sitemap`);
    continue;
  }
  if (robots.split(',').some((token) => token.trim().toLowerCase() === 'noindex')) {
    if (indexedSet.has(url)) errors.push(`${path}: una página noindex está en el sitemap`);
    continue;
  }
  indexableHtml.add(url);
  const isEnglish = path.startsWith('/en/');
  const lang = isEnglish ? 'en' : 'es';
  if (!html.includes(`<html lang="${lang}">`)) errors.push(`${path}: idioma del documento incorrecto`);
  const pair = languagePairs[path];
  const alts = [...html.matchAll(/<link rel="alternate" hreflang="(es|en)" href="([^"]+)"/g)];
  if (pair) {
    if (alts.length !== 2) errors.push(`${path}: faltan alternativas es/en`);
    for (const code of ['es','en']) {
      const expected = new URL(pair[code], siteUrl).href;
      if (!indexedSet.has(expected) || !alts.some(m => m[1] === code && m[2] === expected)) errors.push(`${path}: alternativa ${code} incorrecta o fuera del sitemap`);
    }
  } else if (alts.length) errors.push(`${path}: alternativas sin página equivalente`);
  if (isEnglish) {
    if (!html.includes('lang="es" aria-label="Español"')) errors.push(`${path}: falta selector a español`);
    const escapedLangLinks = [...html.matchAll(/<(?:a|form) [^>]*(?:href|action)="([^"]+)"/g)].map(m=>m[1]);
    for (const href of escapedLangLinks) {
      if (/^(https?:|mailto:|tel:|#)/i.test(href)) continue;
      const target = new URL(href, url);
      if (target.pathname.startsWith('/en/') || target.pathname.startsWith('/assets/')) continue;
      // Spanish is available only through the deliberate language selector.
      if (!html.includes(`href="${href}" hreflang="es"`)) errors.push(`${path}: enlace involuntario a español: ${href}`);
    }
  }
  if (canonicals[0] !== url) errors.push(`${path}: canónica diferente de ${url}`);
  if (!indexedSet.has(url)) errors.push(`${path}: página indexable ausente del sitemap`);
}
for (const url of indexedSet) {
  if (!indexableHtml.has(url)) errors.push(`Sitemap: ${url} no corresponde a una página canónica indexable`);
}

if (indexed.filter(url => new URL(url).pathname.startsWith('/en/')).length !== englishPages.length) errors.push('Falta una URL inglesa en el sitemap');

// Compare tag structure, classes, icons and assets without requiring identical text lengths.
const mirroredStructure = html => [...mainBody(html).matchAll(/<(\/?[a-z][\w:-]*)([^>]*)>/gi)].map(([,tag,attrs]) => {
  const details = [...attrs.matchAll(/\b(class|id|viewBox|d)="([^"]*)"/g)].map(([,key,val])=>key+'='+val);
  const image = tag==='img' ? attrs.match(/\bsrc="([^"]+)"/)?.[1].replace(/^(?:\.\.?\/)+/,'') || '' : '';
  return [tag,details,image];
});
for (const page of englishPages) {
  if (!page.es) continue;
  const [es,en] = await Promise.all([page.es,page.path].map(url=>readFile(join(root,url.slice(1),'index.html'),'utf8')));
  // The English pricing page has its own two-link hero action group.
  let enParity = en;
  if (page.path === '/en/pricing/') {
    const pricingActions = /<div class="hero-actions" data-english-pricing-actions>([\s\S]*?)<\/div>/;
    const heroLinks = en.match(pricingActions)?.[1] ?? '';
    if (!heroLinks.includes('href="../../en/contact/" data-track="request_quote_click"') ||
        !heroLinks.includes('href="../../en/case-studies/dabar-ebook-landing-page/"') ||
        !en.includes('Get a landing page quote') || !en.includes('from US$250')) {
      errors.push(`${page.path}: faltan la cotización, el precio inicial o el caso DABAR`);
    }
    enParity = en.replace(pricingActions, '');
  }
  if (JSON.stringify(mirroredStructure(es)) !== JSON.stringify(mirroredStructure(enParity))) {
    errors.push(`${page.path}: su estructura visual diverge de ${page.es}`);
  }
}

if (htmlFiles.length < 25) errors.push(`Solo se generaron ${htmlFiles.length} páginas HTML`);

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}

console.log(`Validación correcta: ${htmlFiles.length} páginas HTML, metadatos y archivos esenciales presentes.`);
