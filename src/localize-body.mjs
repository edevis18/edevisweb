const entities = {amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:'\u00a0'};
const decode = input => input.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (_, key) => {
  if (key.startsWith('#x')) return String.fromCodePoint(parseInt(key.slice(2),16));
  if (key.startsWith('#')) return String.fromCodePoint(Number(key.slice(1)));
  return entities[key] ?? _;
});
const escape = input => input.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#039;');
const words = /[a-zA-ZÁÉÍÓÚÜÑáéíóúñü]/;

export function mainBody(html) {
  const main=html?.match(/<main id="main-content">([\s\S]*?)<\/main>/);
  if (!main) throw new Error('The source template is missing its main content');
  return main[1];
}

// Rendered HTML comes from our own deterministic, escaped templates.
// Only copy and localized link destinations vary; the components, classes and SVGs stay shared.
export function localizeBody(source, dictionary, pairs, page) {
  const missing=new Set();
  const translate = raw => {
    const key=decode(raw).trim();
    if (!words.test(key)) return raw;
    if (!Object.hasOwn(dictionary,key)) {missing.add(key);return raw;}
    const leading=raw.match(/^\s*/)[0];
    const trailing=raw.match(/\s*$/)[0];
    return leading + escape(dictionary[key]) + trailing;
  };
  const localLink = href => {
    if (href.startsWith('https://wa.me/')) {
      const url=new URL(decode(href));
      if (url.searchParams.has('text')) {
        url.searchParams.set('text','Hi Edevis, I would like to discuss a web project.');
      }
      return escape(url.href);
    }
    if (!href.startsWith('/') || href.startsWith('//')) return href;
    const split = href.search(/[?#]/);
    const path = split < 0 ? href : href.slice(0,split);
    const suffix = split < 0 ? '' : href.slice(split);
    if (pairs[path]?.en) return pairs[path].en + suffix;
    if (!path.startsWith('/assets/')) throw new Error('No equivalent for '+href+' on '+page);
    return href;
  };
  const result = mainBody(source).replace(/<[^>]*>|[^<]+/g, token => {
    if (!token.startsWith('<')) return translate(token);
    const quote = /^<a\s/.test(token) && /href="\/contacto\/"/.test(token) && /class="button\b/.test(token) && !token.includes('data-track');
    const tracking = quote ? token.replace(/^<a /, '<a data-track="request_quote_click" ') : token.replace('data-track="whatsapp-cta"','data-track="whatsapp_click"');
    return tracking
      .replace(/\b(alt|aria-label|placeholder|title)="([^"]*)"/g, (_, attr, text) => attr+'="'+translate(text)+'"')
      .replace(/\b(href|action)="([^"]+)"/g, (_, attr, href) => attr+'="'+localLink(href)+'"');
  });
  if(missing.size) throw new Error('Missing English copy on '+page+': '+JSON.stringify([...missing]));
  return result;
}
