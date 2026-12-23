// After the build: writes one ready-made HTML page per department in each language,
// plus a departments overview page, and adds them to dist/sitemap.xml.
//   EN: /services/<slug>/   AR: /ar/services/<slug>/   FR: /fr/services/<slug>/
// The pages are plain HTML (no JavaScript needed), so Google reads them instantly.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { STRINGS } from '../src/i18n/strings.js';
import { SITE } from './seo-meta.mjs';
import { SLUGS, IMAGES, UI, PAGES } from './departments-content.mjs';
import { CLIENTS, LINK_LABELS } from '../src/data/work.js';
import { ARTICLES, BLOG_UI } from './blog-content.mjs';

const WA = '201505901225';
const PHONE = '+20 150 590 1225';
const EMAIL = 'voyage@tazuri.net';
const LANGS = ['en', 'ar', 'fr'];
const prefix = (l) => (l === 'en' ? '' : `/${l}`);
const homePath = (l) => (l === 'en' ? '/' : `/${l}/`);
const hubPath = (l) => `${prefix(l)}/services/`;
const pagePath = (l, slug) => `${prefix(l)}/services/${slug}/`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const wa = (text) => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
const OG_LOCALE = { en: 'en_US', ar: 'ar_EG', fr: 'fr_FR' };

const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
:root{--sage:#8ba888;--dark:#111111;--cream:#fcfcf9;--muted:#6b6b66}
html{scroll-behavior:smooth}
body{background:var(--cream);color:var(--dark);font-family:"Outfit",system-ui,sans-serif;line-height:1.7;-webkit-font-smoothing:antialiased}
html[lang=ar] body{font-family:"Tajawal","Outfit",sans-serif}
h1,h2,h3,.serif{font-family:"Cormorant Garamond",Georgia,serif;font-weight:500;line-height:1.1}
html[lang=ar] h1,html[lang=ar] h2,html[lang=ar] h3,html[lang=ar] .serif{font-family:"Amiri","Cormorant Garamond",serif;font-weight:700;line-height:1.4}
a{color:inherit;text-decoration:none}
.wrap{max-width:1100px;margin:0 auto;padding:0 24px}
header{position:sticky;top:0;z-index:10;background:rgba(17,17,17,.92);backdrop-filter:blur(8px);color:#fff}
header .wrap{display:flex;align-items:center;justify-content:space-between;height:68px;gap:16px}
header img{height:38px;filter:brightness(0) invert(1)}
.langs{display:flex;gap:4px;direction:ltr}
.langs a{font-size:12px;font-weight:700;padding:6px 10px;border-radius:999px;color:rgba(255,255,255,.6)}
.langs a.on{background:var(--sage);color:#fff}
.hdr-cta{font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;background:var(--sage);color:#000;padding:10px 18px;border-radius:999px;white-space:nowrap}
.hero{position:relative;background:var(--dark);color:#fff;overflow:hidden}
.hero img.bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.35;filter:grayscale(1) contrast(1.2)}
.hero:after{content:"";position:absolute;inset:0;background:linear-gradient(to top,#111 10%,rgba(17,17,17,.6) 60%,rgba(17,17,17,.3))}
.hero .wrap{position:relative;z-index:1;padding-top:90px;padding-bottom:80px}
.crumbs{font-size:13px;color:rgba(255,255,255,.55);margin-bottom:28px}
.crumbs a:hover{color:#fff}
.kicker{color:var(--sage);font-size:12px;font-weight:700;letter-spacing:.3em;text-transform:uppercase;margin-bottom:16px;display:block}
.hero h1{font-size:clamp(38px,6vw,72px);max-width:900px}
.hero .lead{margin-top:24px;font-size:clamp(17px,2vw,20px);color:rgba(255,255,255,.78);max-width:720px;border-inline-start:2px solid rgba(139,168,136,.6);padding-inline-start:20px}
.btn{display:inline-flex;align-items:center;gap:10px;margin-top:36px;background:var(--sage);color:#000;font-weight:700;font-size:13px;letter-spacing:.14em;text-transform:uppercase;padding:16px 28px;border-radius:999px;transition:background .3s}
.btn:hover{background:#fff}
html[lang=ar] .btn,html[lang=ar] .hdr-cta,html[lang=ar] .kicker{letter-spacing:0}
section.blk{padding:80px 0;border-bottom:1px solid rgba(17,17,17,.08)}
section.blk h2{font-size:clamp(30px,4vw,48px);margin-bottom:32px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:16px}
.card{background:#fff;border:1px solid rgba(17,17,17,.07);border-radius:24px;padding:28px}
.card .n{color:var(--sage);font-weight:700;font-size:13px;letter-spacing:.2em}
.card h3{font-size:26px;margin:10px 0 8px}
.card p{color:var(--muted);font-size:15px}
.items{list-style:none;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px}
.items li{background:#fff;border:1px solid rgba(17,17,17,.07);border-radius:18px;padding:20px 22px;font-size:17px;display:flex;gap:12px;align-items:center}
.items li:before{content:"";width:8px;height:8px;border-radius:50%;background:var(--sage);flex:none}
.who{font-size:clamp(20px,2.4vw,26px);max-width:820px}
details{background:#fff;border:1px solid rgba(17,17,17,.07);border-radius:18px;padding:20px 24px;margin-bottom:12px}
summary{cursor:pointer;font-weight:600;font-size:18px;list-style:none}
summary::-webkit-details-marker{display:none}
summary:after{content:"+";float:inline-end;color:var(--sage);font-size:22px;line-height:1}
details[open] summary:after{content:"–"}
details p{margin-top:12px;color:var(--muted)}
.cta{background:var(--dark);color:#fff;text-align:center;padding:90px 0}
.cta h2{font-size:clamp(34px,5vw,60px)}
.cta p{color:rgba(255,255,255,.7);margin:18px auto 0;max-width:560px}
.others{display:flex;flex-wrap:wrap;gap:10px}
.others a{border:1px solid rgba(17,17,17,.15);border-radius:999px;padding:10px 18px;font-size:15px;transition:all .3s}
.others a:hover{background:var(--dark);color:#fff}
footer{background:var(--dark);color:rgba(255,255,255,.6);padding:48px 0;font-size:14px}
footer .wrap{display:flex;flex-wrap:wrap;gap:24px;justify-content:space-between}
footer a:hover{color:#fff}
.float{position:fixed;bottom:22px;inset-inline-end:22px;z-index:20;width:58px;height:58px;border-radius:50%;background:var(--dark);border:2px solid var(--sage);display:flex;align-items:center;justify-content:center;box-shadow:0 10px 30px rgba(0,0,0,.3)}
.float svg{width:28px;height:28px;fill:var(--sage)}
.hub .card{display:flex;flex-direction:column;transition:transform .3s,box-shadow .3s}
.hub .card:hover{transform:translateY(-4px);box-shadow:0 20px 40px rgba(0,0,0,.08)}
.hub .card .tag{color:var(--sage);font-size:12px;letter-spacing:.15em;text-transform:uppercase;margin-bottom:8px}
.hub .card .more{margin-top:auto;padding-top:16px;font-weight:700;font-size:13px}
@media(max-width:640px){.hdr-cta{display:none}.hero .wrap{padding-top:60px;padding-bottom:56px}section.blk{padding:56px 0}}
`;

const WA_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1s-.5-.1-.7.1-.8 1-1 1.2-.4.2-.7.1a8.2 8.2 0 0 1-4-3.5c-.3-.5.3-.5.9-1.6.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 0 0-.8.4 3.5 3.5 0 0 0-1.1 2.6 6 6 0 0 0 1.3 3.2 13.8 13.8 0 0 0 5.3 4.7c2 .8 2.7.9 3.7.7a3.1 3.1 0 0 0 2-1.4 2.5 2.5 0 0 0 .2-1.4c-.1-.2-.3-.2-.6-.4ZM12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Z"/></svg>';

function head(lang, { title, desc, path, alternates, jsonld }) {
  const url = SITE + path;
  return `<!doctype html>
<html lang="${lang}"${lang === 'ar' ? ' dir="rtl"' : ''}>
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}" />
<link rel="canonical" href="${url}" />
${alternates.map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${SITE + p}" />`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${SITE + alternates[0][1]}" />
<link rel="icon" type="image/png" href="/assets/Final Logo-01.png" />
<meta name="theme-color" content="#111111" />
<meta property="og:type" content="website" />
<meta property="og:site_name" content="Maison Tazuri" />
<meta property="og:locale" content="${OG_LOCALE[lang]}" />
<meta property="og:url" content="${url}" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(desc)}" />
<meta property="og:image" content="${SITE}/assets/Final%20Logo-01.png" />
<meta name="twitter:card" content="summary_large_image" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600&family=Outfit:wght@300;400;600;700&family=Amiri:wght@400;700&family=Tajawal:wght@400;500;700&display=swap" rel="stylesheet" />
<style>${CSS}</style>
${jsonld.map((j) => `<script type="application/ld+json">${JSON.stringify(j)}</script>`).join('\n')}
</head>
<body>`;
}

function header(lang, alternates, u) {
  return `<header><div class="wrap">
<a href="${homePath(lang)}" aria-label="Maison Tazuri"><img src="/assets/Final Logo-01.png" alt="Maison Tazuri" /></a>
<nav class="langs">${alternates.map(([l, p]) => `<a href="${p}" hreflang="${l}"${l === lang ? ' class="on"' : ''}>${l === 'ar' ? 'ع' : l.toUpperCase()}</a>`).join('')}</nav>
<a class="hdr-cta" href="${wa(STRINGS[lang].waConsult)}" target="_blank" rel="noopener">${esc(STRINGS[lang].hero.consult)}</a>
</div></header>`;
}

function footer(lang, u) {
  const c = STRINGS[lang].contact;
  return `<footer><div class="wrap">
<div><strong style="color:#fff">Maison Tazuri</strong><br />${esc(c.address)}<br />${esc(c.hours)}</div>
<div><a href="https://wa.me/${WA}" target="_blank" rel="noopener">WhatsApp</a> · <a href="tel:+${WA}" dir="ltr">${PHONE}</a><br /><a href="mailto:${EMAIL}">${EMAIL}</a></div>
<div><a href="${homePath(lang)}">${esc(u.home)}</a> · <a href="${hubPath(lang)}">${esc(u.departments)}</a>${lang === 'ar' ? ' · <a href="/ar/blog/">المقالات</a>' : ''} · <a href="/privacy/">${esc(STRINGS[lang].footer.privacy)}</a></div>
</div></footer>
<a class="float" href="${wa(STRINGS[lang].waDefault)}" target="_blank" rel="noopener" aria-label="WhatsApp">${WA_ICON}</a>
</body></html>`;
}

const ORG = {
  '@type': 'ProfessionalService',
  '@id': `${SITE}/#org`,
  name: 'Maison Tazuri',
  url: `${SITE}/`,
  telephone: '+201505901225',
  email: EMAIL,
  address: { '@type': 'PostalAddress', streetAddress: '12 El-Fareek Mahmoud Shoukry St, Kobry El Kobba', addressLocality: 'Heliopolis, Cairo', addressCountry: 'EG' },
};

const written = [];
const write = (path, html) => {
  const file = `dist${path}index.html`;
  mkdirSync(file.replace(/index\.html$/, ''), { recursive: true });
  writeFileSync(file, html);
  written.push(path);
};

for (const lang of LANGS) {
  const u = UI[lang];
  const list = STRINGS[lang].services.list;

  // Department pages
  SLUGS.forEach((slug, i) => {
    const d = list[i];
    const p = PAGES[lang][i];
    const path = pagePath(lang, slug);
    const alternates = LANGS.map((l) => [l, pagePath(l, slug)]);
    const jsonld = [
      { '@context': 'https://schema.org', '@type': 'Service', name: d.name, serviceType: d.name, description: p.desc, url: SITE + path, areaServed: ['Cairo', 'Giza', 'Egypt'], provider: ORG },
      { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: p.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
      { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: u.home, item: SITE + homePath(lang) },
        { '@type': 'ListItem', position: 2, name: u.departments, item: SITE + hubPath(lang) },
        { '@type': 'ListItem', position: 3, name: d.name, item: SITE + path },
      ] },
    ];
    const html = `${head(lang, { title: p.title, desc: p.desc, path, alternates, jsonld })}
${header(lang, alternates, u)}
<main>
<section class="hero"><img class="bg" src="/assets/services/${IMAGES[i]}" alt="" /><div class="wrap">
<nav class="crumbs"><a href="${homePath(lang)}">${esc(u.home)}</a> / <a href="${hubPath(lang)}">${esc(u.departments)}</a> / ${esc(d.name)}</nav>
<span class="kicker">${String(i + 1).padStart(2, '0')} · ${esc(d.tag)}</span>
<h1>${esc(p.h1)}</h1>
<p class="lead">${esc(p.lead)}</p>
<a class="btn" href="${wa(u.quoteMsg + d.name)}" target="_blank" rel="noopener">${esc(u.cta)}</a>
</div></section>
<section class="blk"><div class="wrap">
<span class="kicker">${esc(d.name)}</span><h2>${esc(u.whatWeDo)}</h2>
<ul class="items">${d.items.map((it) => `<li>${esc(it)}</li>`).join('')}</ul>
</div></section>
<section class="blk"><div class="wrap">
<h2>${esc(u.whoFor)}</h2><p class="who serif">${esc(u.whoForText)}</p>
</div></section>
<section class="blk"><div class="wrap">
<h2>${esc(u.how)}</h2>
<div class="grid">${u.steps.map(([t, x], k) => `<div class="card"><span class="n">0${k + 1}</span><h3>${esc(t)}</h3><p>${esc(x)}</p></div>`).join('')}</div>
</div></section>
<section class="blk"><div class="wrap">
<h2>${esc(u.faq)}</h2>
${p.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
</div></section>
<section class="cta"><div class="wrap">
<h2>${esc(u.ctaTitle)}</h2><p>${esc(u.ctaText)}</p>
<a class="btn" href="${wa(u.quoteMsg + d.name)}" target="_blank" rel="noopener">${esc(u.cta)}</a>
</div></section>
<section class="blk"><div class="wrap">
<h2>${esc(u.others)}</h2>
<div class="others">${SLUGS.map((s, k) => (k === i ? '' : `<a href="${pagePath(lang, s)}">${esc(list[k].name)}</a>`)).join('')}</div>
</div></section>
</main>
${footer(lang, u)}`;
    write(path, html);
  });

  // Departments overview page
  const path = hubPath(lang);
  const alternates = LANGS.map((l) => [l, hubPath(l)]);
  const jsonld = [{ '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: SLUGS.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: list[i].name, url: SITE + pagePath(lang, s) })) }];
  const html = `${head(lang, { title: u.hubTitle, desc: u.hubDesc, path, alternates, jsonld })}
${header(lang, alternates, u)}
<main class="hub">
<section class="hero"><img class="bg" src="/assets/services/Compass.webp" alt="" /><div class="wrap">
<nav class="crumbs"><a href="${homePath(lang)}">${esc(u.home)}</a> / ${esc(u.departments)}</nav>
<span class="kicker">${esc(STRINGS[lang].services.kicker)}</span>
<h1>${esc(u.hubH1)}</h1>
<p class="lead">${esc(u.hubLead)}</p>
</div></section>
<section class="blk"><div class="wrap"><div class="grid">
${SLUGS.map((s, i) => `<a class="card" href="${pagePath(lang, s)}"><span class="n">${String(i + 1).padStart(2, '0')}</span><h3>${esc(list[i].name)}</h3><span class="tag">${esc(list[i].tag)}</span><p>${esc(list[i].desc)}</p><span class="more">${esc(u.learnMore)} →</span></a>`).join('\n')}
</div></div></section>
<section class="cta"><div class="wrap">
<h2>${esc(u.ctaTitle)}</h2><p>${esc(u.ctaText)}</p>
<a class="btn" href="${wa(STRINGS[lang].waConsult)}" target="_blank" rel="noopener">${esc(STRINGS[lang].hero.consult)}</a>
</div></section>
</main>
${footer(lang, u)}`;
  write(path, html);
}

// ---------- Work (portfolio) pages: /work/, /ar/work/, /fr/work/ ----------
const WORK = {
  en: { title: 'Our Work | Maison Tazuri — Campaigns, Designs & Reels in Cairo', desc: 'Real designs, reels and campaigns Maison Tazuri made for fashion, beauty, healthcare, pharmacy, law and food brands in Egypt.', h1: 'Our work', lead: 'Real designs, reels and campaigns we made for our clients — fashion, beauty, healthcare, pharmacy, law and food brands in Egypt.', label: 'Work', made: 'by Maison Tazuri', cta: 'I want work like this', msg: "Hi Tazuri, I saw your work on the website and I'd like something like it for my brand" },
  ar: { title: 'أعمالنا | ميزون تازوري — حملات وتصميمات وريلز في القاهرة', desc: 'تصميمات وريلز وحملات حقيقية عملتها ميزون تازوري لبراندات فاشون وبيوتي وطبي وصيدليات ومحاماة ومطاعم في مصر.', h1: 'أعمالنا', lead: 'تصميمات وريلز وحملات حقيقية عملناها لعملائنا — فاشون، بيوتي، طبي، صيدليات، محاماة، ومطاعم في مصر.', label: 'أعمالنا', made: 'من ميزون تازوري', cta: 'عايز شغل زي ده', msg: 'أهلاً تازوري، شفت شغلكم على الموقع وعايز حاجة زيه للبراند بتاعي' },
  fr: { title: 'Nos réalisations | Maison Tazuri — Campagnes, créations et reels au Caire', desc: 'De vraies créations, reels et campagnes réalisés par Maison Tazuri pour des marques de mode, beauté, santé, pharmacie, droit et restauration en Égypte.', h1: 'Nos réalisations', lead: 'De vraies créations, reels et campagnes réalisés pour nos clients — mode, beauté, santé, pharmacie, droit et restauration en Égypte.', label: 'Réalisations', made: 'par Maison Tazuri', cta: 'Je veux un travail comme ça', msg: "Bonjour Tazuri, j'ai vu vos réalisations sur le site et je voudrais quelque chose de similaire pour ma marque" },
};
const workPath = (l) => `${prefix(l)}/work/`;
const WORK_CSS = `.wk{columns:2;column-gap:14px}@media(min-width:800px){.wk{columns:4}}.wk>*{break-inside:avoid;margin-bottom:14px;display:block;width:100%;border-radius:18px;overflow:hidden;background:#eee}.wk img,.wk video{width:100%;display:block}.cl{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 26px}.cl a{border:1px solid rgba(17,17,17,.15);border-radius:999px;padding:6px 14px;font-size:13px}.cl a:hover{background:#111;color:#fff}.sec{color:#8ba888;font-size:12px;letter-spacing:.2em;text-transform:uppercase}html[lang=ar] .sec{letter-spacing:0}.jump{display:flex;flex-wrap:wrap;gap:10px;margin-top:28px}.jump a{border:1px solid rgba(255,255,255,.25);border-radius:999px;padding:8px 16px;font-size:14px;color:#fff}`;
for (const lang of LANGS) {
  const u = UI[lang]; const w = WORK[lang];
  const path = workPath(lang);
  const alternates = LANGS.map((l) => [l, workPath(l)]);
  const jsonld = [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: w.h1, url: SITE + path, about: CLIENTS.map((c) => ({ '@type': 'Organization', name: c.name[lang], ...(c.links ? { sameAs: Object.values(c.links) } : {}) })), publisher: ORG }];
  const html = `${head(lang, { title: w.title, desc: w.desc, path, alternates, jsonld }).replace('</style>', WORK_CSS + '</style>')}
${header(lang, alternates, u)}
<main>
<section class="hero"><img class="bg" src="/assets/services/Media-Production.webp" alt="" /><div class="wrap">
<nav class="crumbs"><a href="${homePath(lang)}">${esc(u.home)}</a> / ${esc(w.label)}</nav>
<span class="kicker">Maison Tazuri</span>
<h1>${esc(w.h1)}</h1>
<p class="lead">${esc(w.lead)}</p>
<nav class="jump">${CLIENTS.map((c) => `<a href="#${c.key}">${esc(c.name[lang])}</a>`).join('')}</nav>
</div></section>
${CLIENTS.map((c) => `<section class="blk" id="${c.key}"><div class="wrap">
<span class="sec">${esc(c.sector[lang])}</span>
<h2 style="margin:8px 0 0">${esc(c.name[lang])}</h2>
${c.links ? `<div class="cl" dir="ltr">${Object.entries(c.links).map(([k, h]) => `<a href="${h}" target="_blank" rel="noopener">${LINK_LABELS[k]} ↗</a>`).join('')}</div>` : '<div style="height:24px"></div>'}
<div class="wk">${c.items.map((it) => it.type === 'video'
    ? `<video controls preload="none" playsinline poster="/assets/work/${it.id}.webp" src="/assets/work/${it.id}.mp4" aria-label="${esc(c.name[lang])} — ${esc(c.sector[lang])}"></video>`
    : `<a href="/assets/work/${it.id}.webp" target="_blank" rel="noopener"><img loading="lazy" src="/assets/work/${it.id}-s.webp" width="540" height="675" alt="${esc(c.name[lang])} — ${esc(c.sector[lang])} ${esc(w.made)}" /></a>`).join('')}</div>
</div></section>`).join('\n')}
<section class="cta"><div class="wrap">
<h2>${esc(u.ctaTitle)}</h2><p>${esc(u.ctaText)}</p>
<a class="btn" href="${wa(w.msg)}" target="_blank" rel="noopener">${esc(w.cta)}</a>
</div></section>
</main>
${footer(lang, u)}`;
  write(path, html);
}

// ---------- Ready-made text inside the home pages (Google reads it before the app starts) ----------
for (const lang of LANGS) {
  const file = `dist${homePath(lang)}index.html`;
  if (!existsSync(file)) continue;
  const S = STRINGS[lang]; const u = UI[lang];
  const block = `<div style="background:#0a0a0a;color:#fcfcf9;min-height:100vh;padding:48px 24px;font-family:sans-serif;line-height:1.7">
<h1>Maison Tazuri — ${esc({ en: 'Creative & marketing agency in Cairo', ar: 'وكالة دعاية وتسويق في القاهرة', fr: 'Agence créative et marketing au Caire' }[lang])}</h1>
<p>${esc(u.hubLead)}</p>
<h2>${esc(u.departments)}</h2>
<ul>${SLUGS.map((s, i) => `<li><a style="color:#8ba888" href="${pagePath(lang, s)}">${esc(S.services.list[i].name)}</a> — ${esc(S.services.list[i].desc)}</li>`).join('')}</ul>
<h2><a style="color:#8ba888" href="${workPath(lang)}">${esc(WORK[lang].h1)}</a></h2>
<p>${CLIENTS.map((c) => esc(c.name[lang])).join(' · ')}</p>
${lang === 'ar' ? `<h2><a style="color:#8ba888" href="/ar/blog/">${esc(BLOG_UI.label)}</a></h2><ul>${ARTICLES.map((a) => `<li><a style="color:#8ba888" href="/ar/blog/${a.slug}/">${esc(a.h1)}</a></li>`).join('')}</ul>` : ''}
<p>${esc(S.contact.address)} · ${esc(S.contact.hours)} · <a style="color:#8ba888" href="https://wa.me/${WA}">${PHONE}</a> · ${EMAIL}</p>
</div>`;
  const h = readFileSync(file, 'utf8').replace('<div id="root"></div>', `<div id="root">${block}</div>`);
  writeFileSync(file, h);
}


// ---------- Arabic articles: /ar/blog/ and /ar/blog/<slug>/ ----------
const BLOG_CSS = `.art{max-width:760px}.art h2{font-size:clamp(26px,3vw,34px);margin:44px 0 14px}.art p{font-size:18px;margin-bottom:16px;color:#2b2b28}.art ul{margin:0 0 18px;padding-inline-start:22px}.art li{font-size:18px;margin-bottom:8px}.meta{color:rgba(255,255,255,.55);font-size:14px;margin-top:18px}.rel{display:inline-block;margin-top:28px;border:1px solid rgba(17,17,17,.15);border-radius:999px;padding:10px 18px}.rel:hover{background:#111;color:#fff}`;
{
  const lang = 'ar'; const u = UI.ar; const B = BLOG_UI; const S = STRINGS.ar;
  const hub = '/ar/blog/';
  const words = (a) => [a.lead, ...a.body.flatMap(([t, x]) => (t === 'ul' ? x : [x]))].join(' ').split(/\s+/).length;
  for (const a of ARTICLES) {
    const path = `${hub}${a.slug}/`;
    const di = SLUGS.indexOf(a.dept);
    const jsonld = [
      { '@context': 'https://schema.org', '@type': 'Article', headline: a.h1, description: a.desc, inLanguage: 'ar', datePublished: a.date, dateModified: a.date, mainEntityOfPage: SITE + path, author: { '@type': 'Organization', name: 'Maison Tazuri', url: SITE + '/' }, publisher: ORG },
      { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: u.home, item: SITE + '/ar/' },
        { '@type': 'ListItem', position: 2, name: B.label, item: SITE + hub },
        { '@type': 'ListItem', position: 3, name: a.h1, item: SITE + path },
      ] },
    ];
    const alternates = [['ar', path]];
    const html = `${head(lang, { title: a.title, desc: a.desc, path, alternates, jsonld }).replace('</style>', BLOG_CSS + '</style>')}
${header(lang, alternates, u)}
<main>
<section class="hero"><img class="bg" src="/assets/services/${IMAGES[di]}" alt="" /><div class="wrap">
<nav class="crumbs"><a href="/ar/">${esc(u.home)}</a> / <a href="${hub}">${esc(B.label)}</a></nav>
<h1>${esc(a.h1)}</h1>
<p class="lead">${esc(a.lead)}</p>
<p class="meta">ميزون تازوري · ${Math.max(2, Math.round(words(a) / 180))} ${esc(B.minutes)}</p>
</div></section>
<section class="blk"><div class="wrap"><article class="art">
${a.body.map(([t, x]) => (t === 'h2' ? `<h2>${esc(x)}</h2>` : t === 'p' ? `<p>${esc(x)}</p>` : `<ul>${x.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`)).join('\n')}
<a class="rel" href="${pagePath('ar', a.dept)}">${esc(B.related)}: ${esc(S.services.list[di].name)} ←</a>
</article></div></section>
<section class="cta"><div class="wrap">
<h2>${esc(B.ctaTitle)}</h2><p>${esc(B.ctaText)}</p>
<a class="btn" href="${wa('أهلاً تازوري، قريت مقال "' + a.h1 + '" وعايز أسأل')}" target="_blank" rel="noopener">${esc(B.cta)}</a>
</div></section>
<section class="blk"><div class="wrap"><h2>${esc(B.more)}</h2>
<div class="others">${ARTICLES.filter((x) => x !== a).map((x) => `<a href="${hub}${x.slug}/">${esc(x.h1)}</a>`).join('')}</div>
</div></section>
</main>
${footer(lang, u)}`;
    write(path, html);
  }
  const jsonld = [{ '@context': 'https://schema.org', '@type': 'Blog', name: B.hubH1, url: SITE + hub, inLanguage: 'ar', publisher: ORG, blogPost: ARTICLES.map((a) => ({ '@type': 'BlogPosting', headline: a.h1, url: `${SITE}${hub}${a.slug}/`, datePublished: a.date })) }];
  const html = `${head(lang, { title: B.hubTitle, desc: B.hubDesc, path: hub, alternates: [['ar', hub]], jsonld })}
${header(lang, [['ar', hub]], u)}
<main class="hub">
<section class="hero"><img class="bg" src="/assets/services/Compass.webp" alt="" /><div class="wrap">
<nav class="crumbs"><a href="/ar/">${esc(u.home)}</a> / ${esc(B.label)}</nav>
<h1>${esc(B.hubH1)}</h1><p class="lead">${esc(B.hubLead)}</p>
</div></section>
<section class="blk"><div class="wrap"><div class="grid">
${ARTICLES.map((a) => `<a class="card" href="${hub}${a.slug}/"><h3>${esc(a.h1)}</h3><p>${esc(a.desc)}</p><span class="more">${esc(B.read)} ←</span></a>`).join('\n')}
</div></div></section>
</main>
${footer(lang, u)}`;
  write(hub, html.replace('</body>', '<!-- published via GitHub auto-update -->\n</body>'));
}

console.log(`departments+work: wrote ${written.length} pages`);

// Add the new pages to the sitemap (with their language versions).
const sm = 'dist/sitemap.xml';
if (existsSync(sm)) {
  const today = new Date().toISOString().slice(0, 10);
  const group = (fn) => LANGS.map((l) => fn(l));
  const entries = [];
  const addGroup = (paths, priority) => {
    const alts = LANGS.map((l, k) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${SITE + paths[k]}" />`).join('\n');
    for (const p of paths) entries.push(`  <url>\n    <loc>${SITE + p}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>${priority}</priority>\n${alts}\n  </url>`);
  };
  addGroup(group(hubPath), '0.8');
  for (const s of SLUGS) addGroup(group((l) => pagePath(l, s)), '0.8');
  addGroup(group(workPath), '0.9');
  for (const p of ['/ar/blog/', ...ARTICLES.map((a) => `/ar/blog/${a.slug}/`)]) entries.push(`  <url>\n    <loc>${SITE + p}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n  </url>`);
  const xml = readFileSync(sm, 'utf8').replace('</urlset>', `${entries.join('\n')}\n</urlset>`);
  writeFileSync(sm, xml);
  console.log(`departments: added ${entries.length} URLs to sitemap.xml`);
}
