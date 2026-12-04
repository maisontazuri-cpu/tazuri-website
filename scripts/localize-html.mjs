// After `vite build`: writes dist/index.html (EN), dist/ar/index.html and dist/fr/index.html
// with the right language, title, description, canonical and social tags — so Google and
// WhatsApp/Facebook previews see each language correctly. Also writes dist/sitemap.xml.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { SITE, META } from './seo-meta.mjs';

const base = readFileSync('dist/index.html', 'utf8');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const setMeta = (html, attr, key, value) => {
  const re = new RegExp(`(<meta\\s+${attr}="${key.replace(/[.:]/g, '\\$&')}"\\s+content=")[^"]*(")`, 's');
  if (!re.test(html)) throw new Error(`missing meta ${key}`);
  return html.replace(re, `$1${esc(value)}$2`);
};

for (const [lang, m] of Object.entries(META)) {
  const url = SITE + m.path;
  let h = base;
  h = h.replace(/<html lang="[^"]*"[^>]*>/, `<html lang="${lang}"${lang === 'ar' ? ' dir="rtl"' : ''}>`);
  h = h.replace(/<title>[^<]*<\/title>/, `<title>${esc(m.title)}</title>`);
  h = h.replace(/<link rel="canonical" href="[^"]*"\s*\/>/, `<link rel="canonical" href="${url}" />`);
  h = setMeta(h, 'name', 'description', m.description);
  h = setMeta(h, 'property', 'og:url', url);
  h = setMeta(h, 'property', 'og:title', m.title);
  h = setMeta(h, 'property', 'og:description', m.description);
  h = setMeta(h, 'property', 'og:locale', m.locale);
  h = setMeta(h, 'property', 'twitter:url', url);
  h = setMeta(h, 'property', 'twitter:title', m.title);
  h = setMeta(h, 'property', 'twitter:description', m.description);
  const out = lang === 'en' ? 'dist/index.html' : `dist/${lang}/index.html`;
  mkdirSync(out.replace(/\/index\.html$/, ''), { recursive: true });
  writeFileSync(out, h);
  console.log(`seo: ${out} (${lang})`);
}

const today = new Date().toISOString().slice(0, 10);
const alts = Object.entries(META).map(([l, m]) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${SITE + m.path}" />`)
  .concat(`    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/" />`).join('\n');
const urls = Object.values(META).map((m) => `  <url>
    <loc>${SITE + m.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
${alts}
  </url>`).join('\n');
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
  <url>
    <loc>${SITE}/privacy/</loc>
    <lastmod>${today}</lastmod>
    <priority>0.3</priority>
  </url>
</urlset>
`);
console.log('seo: dist/sitemap.xml');
