// Builds the website from content/site.json into dist/. No dependencies: Node 18 or newer.
// node scripts/build.mjs
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, existsSync } from 'node:fs';
import { ICON, SOCIAL } from './icons.mjs';
import { svg, ART } from './sketch.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const S = JSON.parse(readFileSync(ROOT + 'content/site.json', 'utf8'));
const OUT = ROOT + 'dist/';
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
cpSync(ROOT + 'src/assets', OUT + 'assets', { recursive: true });
const VERSION = JSON.parse(readFileSync(ROOT + 'package.json', 'utf8')).version;
const BUILT = new Date().toISOString().slice(0, 10);

const h = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const P = S.person, C = S.contact, SITE = S.site, L = SITE.launcher;
const abs = p => /^https?:/.test(p) ? p : SITE.url.replace(/\/$/, '') + '/' + p.replace(/^\//, '');
const wa = C.whatsapp ? `https://wa.me/${C.whatsapp}` : '';

// Every way to reach Felix, in order; empty values are left out.
const SOCIAL_URL = { x: v => /^https?:/.test(v) ? v : `https://x.com/${v.replace(/^@/, '')}`, instagram: v => /^https?:/.test(v) ? v : `https://instagram.com/${v.replace(/^@/, '')}`, tiktok: v => /^https?:/.test(v) ? v : `https://tiktok.com/@${v.replace(/^@/, '')}`, telegram: v => /^https?:/.test(v) ? v : `https://t.me/${v.replace(/^@/, '')}`, snapchat: v => /^https?:/.test(v) ? v : `https://snapchat.com/add/${v.replace(/^@/, '')}` };
const contacts = [
  C.whatsapp && { k: 'whatsapp', label: 'WhatsApp', value: C.whatsapp_label, url: wa },
  C.phone && { k: 'phone', label: 'Phone', value: C.phone_label, url: `tel:${C.phone}` },
  C.email && { k: 'mail', label: 'Email', value: C.email, url: `mailto:${C.email}` },
  C.letxcode && { k: 'open', label: 'LetxCode, my team', value: C.letxcode.replace(/^https:\/\//, ''), url: C.letxcode },
  ...SOCIAL.filter(([k]) => C[k]).map(([k, label]) => ({ k, label, value: (C[k].replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')), url: SOCIAL_URL[k] ? SOCIAL_URL[k](C[k]) : C[k] }))
].filter(Boolean);
const sameAs = contacts.filter(c => /^https:/.test(c.url) && c.k !== 'whatsapp').map(c => c.url);

// a hand-drawn picture that seems to be drawn again while you look, then rests (sketch.mjs)
const sk = (n, cls = '') => { if (!ART[n]) throw new Error(`no drawing called ${n}`); return `<span class="sk sk-${n}${cls && ' ' + cls}" aria-hidden="true">${svg(n, { shake: ART[n][1] > 100 ? 2 : 2.4 })}</span>`; };
const NAV = [['/#apps', 'Apps'], ['/#work', 'Work'], ['/download/', 'Download'], ['/#about', 'About'], ['/#contact', 'Contact']];

function page({ path, title, description, body, jsonld = [], current = '' }) {
  const url = abs(path);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${h(title)}</title>
<meta name="description" content="${h(description)}">
<link rel="canonical" href="${h(url)}">
<meta name="theme-color" content="#14213d">
<meta property="og:type" content="website">
<meta property="og:title" content="${h(title)}">
<meta property="og:description" content="${h(description)}">
<meta property="og:url" content="${h(url)}">
<meta property="og:image" content="${h(abs('assets/img/og.png'))}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="preload" href="/assets/fonts/fraunces-var.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/jakarta-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css?v=${VERSION}">
${jsonld.map(j => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`).join('\n')}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <div class="wrap top-in">
    <a class="mark" href="/" aria-label="${h(P.name)}, home"><span class="mono">${h(P.initials)}</span><span class="mark-name">${h(P.name)}</span></a>
    <nav aria-label="Main"><ul>${NAV.map(([u, l]) => `<li${l === 'Work' || l === 'About' ? ' class="hide-xs"' : ''}><a href="${u}"${current === l ? ' aria-current="page"' : ''}>${l}</a></li>`).join('')}</ul></nav>
    ${wa ? `<a class="btn small ghost hide-sm" href="${wa}" rel="noopener">${ICON.whatsapp}<span>Message me</span></a>` : ''}
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="foot">
  <div class="wrap foot-in">
    <div>
      <p class="foot-name">${h(P.name)}</p>
      <p class="muted">${h(P.role)}, ${h(P.place)}.</p>
    </div>
    <ul class="foot-links">
      ${contacts.map(c => `<li><a href="${h(c.url)}" rel="noopener" aria-label="${h(c.label)}" title="${h(c.label)}">${ICON[c.k]}</a></li>`).join('')}
    </ul>
    <p class="muted small">Also at <a href="${h(SITE.mirror)}">${h(SITE.mirror.replace('https://', ''))}</a>. Site version ${VERSION}, built ${BUILT}.</p>
  </div>
</footer>
<script src="/assets/site.js?v=${VERSION}" defer></script>
</body>
</html>
`;
}

const shot = (src, alt, cls) => `<img class="${cls}" src="/${h(src)}" alt="${h(alt)}" width="${/phone/.test(src) ? 540 : 1240}" height="${/phone/.test(src) ? 1108 : 775}" loading="lazy" decoding="async">`;

function appBlock(a, i) {
  const [phone, wide] = a.shots;
  return `<article class="app c-${h(a.id)}" id="${h(a.id)}">
  <div class="app-copy">
    <div class="app-head"><img class="app-icon" src="/${h(a.icon)}" alt="" width="56" height="56"><div><h3>${h(a.name)}</h3><p class="app-tag">${h(a.tagline)}</p></div></div>
    <p>${h(a.summary)}</p>
    <ul class="ticks">${a.points.map(p => `<li>${ICON.check}<span>${h(p)}</span></li>`).join('')}</ul>
    <div class="actions">
      <a class="btn app-btn" href="${h(a.open)}" rel="noopener">${ICON.open}<span>Open ${h(a.name)}</span></a>
      <button class="btn ghost" type="button" data-install="${h(a.id)}">${ICON.phoneApp}<span>Install on a phone</span></button>
      <a class="btn ghost" href="/download/#windows">${ICON.windows}<span>Get it on Windows</span></a>
    </div>
    <p class="small muted">Free to start. <a href="${h(a.plans)}" rel="noopener">Plans and prices</a>. Also at <a href="${h(a.mirror)}" rel="noopener">${h(a.mirror.replace('https://', ''))}</a>.</p>
  </div>
  <div class="app-shots">
    ${shot(wide, `${a.name} on a laptop`, "shot-wide")}
    ${shot(phone, `${a.name} on a phone`, 'shot-phone')}
    ${a.video ? `<button class="watch" type="button" data-video="/${h(a.video)}" data-poster="/${h(a.video.replace(/\.mp4$/, '.jpg'))}" data-title="${h(a.name)} in under a minute">${ICON.play}<span>Watch ${h(a.name)}</span></button>` : ''}
  </div>
</article>`;
}

const installDialog = `<dialog id="install" aria-labelledby="install-title">
  <form method="dialog" class="dlg">
    <h2 id="install-title">Install <span data-app-name></span> on a phone</h2>
    <p>It installs from the browser, like an app from a store, and updates itself.</p>
    <h3>Android (Chrome)</h3>
    <ol><li>Open <a data-app-link href="#" rel="noopener"></a>.</li><li>Tap the menu (three dots), then <b>Install app</b> or <b>Add to Home screen</b>.</li></ol>
    <h3>iPhone (Safari)</h3>
    <ol><li>Open <a data-app-link href="#" rel="noopener"></a> in Safari.</li><li>Tap Share, then <b>Add to Home Screen</b>.</li></ol>
    <p class="small muted">To remove it later, press and hold its icon and choose Uninstall or Remove App.</p>
    <div class="actions"><button class="btn" value="close">Close</button></div>
  </form>
</dialog>
<dialog id="player" aria-label="Video"><form method="dialog" class="dlg dlg-video"><video controls playsinline preload="none"></video><div class="actions"><button class="btn ghost" value="close">Close video</button></div></form></dialog>`;

// ---------- Home ----------
const appsJsonld = S.apps.map(a => ({ '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: a.name, description: a.summary, applicationCategory: 'EducationalApplication', operatingSystem: 'Web, Android, iOS, Windows', url: a.open, image: abs(a.icon), author: { '@type': 'Person', name: P.name } }));
const personJsonld = { '@context': 'https://schema.org', '@type': 'Person', name: P.name, jobTitle: P.role, url: SITE.url, email: `mailto:${C.email}`, telephone: C.phone, address: { '@type': 'PostalAddress', addressLocality: 'Accra', addressCountry: 'GH' }, sameAs, alumniOf: { '@type': 'CollegeOrUniversity', name: 'University of Ghana' }, worksFor: { '@type': 'EducationalOrganization', name: 'Faith Kids Academy of Excellence' }, knowsAbout: S.about.skills };

const home = page({
  path: '/', current: '', title: SITE.title, description: SITE.description, jsonld: [personJsonld, ...appsJsonld],
  body: `
<section class="hero">
  <div class="wrap hero-in">
    <div class="hero-copy">
            <h1>${h(P.headline)}</h1>
      <p class="lead">${h(P.intro)}</p>
      <div class="actions">
        <a class="btn" href="#apps">See the apps</a>
        <a class="btn ghost" href="/download/">${ICON.windows}<span>Get ${h(L.name)} for Windows</span></a>
      </div>
    </div>
    <div class="hero-art">${sk('room')}</div>
  </div>
</section>

<section class="sec" id="apps" aria-labelledby="apps-h">
  <div class="wrap">
    <h2 id="apps-h">Apps schools use</h2>
    <p class="sec-lead">Open them in any browser, install them on a phone, or get them all on a Windows PC with ${h(L.name)}.</p>
    ${S.apps.map(appBlock).join('\n')}
  </div>
</section>

<section class="sec band" id="launcher" aria-labelledby="launcher-h">
  <div class="wrap band-in">
    <div>
      <h2 id="launcher-h">${h(L.name)} for Windows</h2>
      <p class="lead">${h(L.about)}</p>
      <ul class="ticks on-dark">
        <li>${ICON.download}<span>Install any app in one click, with its own Start menu entry, and a desktop icon if you want one</span></li>
        <li>${ICON.update}<span>The apps are always the latest version, and ${h(L.name)} updates itself</span></li>
        <li>${ICON.remove}<span>Uninstall an app, or everything, from one place</span></li>
      </ul>
    </div>
    <div class="band-cta">
      <a class="btn big gold" href="/download/#windows">${ICON.windows}<span>Download for Windows</span></a>
      <p class="small">${h(L.needs)}</p>
    </div>
  </div>
</section>

<section class="sec page" id="work" aria-labelledby="work-h">
  <div class="wrap">
    <h2 id="work-h">Work</h2>
    <p class="sec-lead">What I have built, and where it is used.</p>
    <ol class="work">
      ${S.work.map(w => `<li class="work-item">${sk(ART[w.art] ? w.art : "pencil")}<div>
        <div class="work-head"><h3>${w.url ? `<a href="${h(w.url)}" rel="noopener">${h(w.name)}</a>` : h(w.name)}</h3>${w.year ? `<span class="muted">${h(w.year)}</span>` : ''}</div>
        <p>${h(w.summary)}</p>
        ${w.tags.length || w.note ? `<p class="made">${w.note ? `${h(w.note)}. ` : ''}${w.tags.length ? 'Made with ' + h(w.tags.join(', ')) : ''}</p>` : ''}</div>
      </li>`).join('')}
    </ol>
  </div>
</section>

<section class="sec" id="about" aria-labelledby="about-h">
  <div class="wrap about">
    <div>
      ${sk('camera')}
      <h2 id="about-h">About me</h2>
      ${S.about.story.map(p => `<p>${h(p)}</p>`).join('')}
      <p><b>${h(P.available)}</b></p>
    </div>
    <aside>
      <h3>Skills</h3>
      <ul class="skills">${S.about.skills.map(s => `<li>${h(s)}</li>`).join('')}</ul>
      <h3>Languages</h3>
      <p>${S.about.languages.map(h).join(', ')}</p>
    </aside>
  </div>
</section>

<section class="sec" id="contact" aria-labelledby="contact-h">
  <div class="wrap">
    <h2 id="contact-h">Get in touch</h2>
    <p class="sec-lead">For a demonstration at your school, a free trial, or anything else. WhatsApp is quickest.</p>
    <ul class="contacts">
      ${contacts.map(c => `<li><a href="${h(c.url)}" rel="noopener">${ICON[c.k]}<span><b>${h(c.label)}</b><span>${h(c.value)}</span></span></a></li>`).join('')}
    </ul>
  </div>
</section>
${installDialog}
<script type="application/json" id="apps-data">${JSON.stringify(Object.fromEntries(S.apps.map(a => [a.id, { name: a.name, open: a.open }]))).replace(/</g, '\\u003c')}</script>`
});
writeFileSync(OUT + 'index.html', home);
// each app's colour: a class, because the site's own security rule refuses colours written into the page
writeFileSync(OUT + 'assets/site.css', readFileSync(ROOT + 'src/assets/site.css', 'utf8') + S.apps.map(a => `.c-${a.id}{--app:${/^#[0-9a-f]{3,8}$/i.test(a.colour) ? a.colour : '#14213d'}}`).join('') + '\n');

// ---------- Download ----------
const download = page({
  path: '/download/', current: 'Download', title: `Download ${L.name} for Windows, or install the apps on a phone`, description: `${L.about} ${L.needs} Phones install each app straight from the browser.`,
  jsonld: [{ '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: L.name, operatingSystem: 'Windows 10, Windows 11', applicationCategory: 'UtilitiesApplication', downloadUrl: L.download, description: L.about, author: { '@type': 'Person', name: P.name } }],
  body: `
<section class="sec first">
  <div class="wrap">
    <h1>Get the apps</h1>
    <p class="lead">On a Windows PC, ${h(L.name)} installs and looks after every app. On a phone, each app installs from the browser.</p>
  </div>
</section>
<section class="sec" id="windows" aria-labelledby="win-h">
  <div class="wrap dl">
    <div class="dl-card">
      <h2 id="win-h">${ICON.windows} ${h(L.name)} for Windows</h2>
      <p>${h(L.about)}</p>
      <a class="btn big" href="${h(L.download)}">${ICON.download}<span>Download the installer</span></a>
      <p class="small muted">${h(L.needs)} Every version, with its changes: <a href="${h(L.repo)}/releases" rel="noopener">releases on GitHub</a>.</p>
    </div>
    <div>
      <h3>Installing</h3>
      <ol class="steps">
        <li>Open the downloaded <b>LetxCodeApps-setup-x64.exe</b> and follow the steps. It installs for you alone, so Windows does not ask for an administrator.</li>
        <li>If Windows says <b>Windows protected your PC</b>, choose <b>More info</b>, then <b>Run anyway</b>. It says this for apps from a new developer without a paid certificate.</li>
        <li>Open <b>${h(L.name)}</b> from the Start menu and press <b>Install</b> on each app you want. Tick or untick <b>Also put a desktop icon</b> first.</li>
      </ol>
      <h3>Updating</h3>
      <p>Each app opens the latest version every time. ${h(L.name)} checks for a new version of itself when it starts and offers it in one click.</p>
      <h3>Uninstalling</h3>
      <p>Remove one app with <b>Uninstall</b> on its card in ${h(L.name)}, or every app at once with <b>Uninstall all apps</b>. To remove ${h(L.name)} too, with every app's shortcuts and sign-ins, use Windows <b>Settings &gt; Apps &gt; Installed apps &gt; ${h(L.name)} &gt; Uninstall</b>.</p>
    </div>
  </div>
</section>
<section class="sec" aria-labelledby="phone-h">
  <div class="wrap">
    <h2 id="phone-h">On a phone or tablet</h2>
    <div class="grid2">
      ${S.apps.map(a => `<div class="mini-app c-${h(a.id)}"><img src="/${h(a.icon)}" alt="" width="48" height="48"><div><h3>${h(a.name)}</h3><p class="small">${h(a.tagline)}</p><div class="actions"><a class="btn app-btn small" href="${h(a.open)}" rel="noopener">${ICON.open}<span>Open</span></a><button class="btn ghost small" type="button" data-install="${h(a.id)}">${ICON.phoneApp}<span>How to install</span></button></div></div></div>`).join('')}
    </div>
  </div>
</section>
${installDialog}
<script type="application/json" id="apps-data">${JSON.stringify(Object.fromEntries(S.apps.map(a => [a.id, { name: a.name, open: a.open }]))).replace(/</g, '\\u003c')}</script>`
});
mkdirSync(OUT + 'download', { recursive: true });
writeFileSync(OUT + 'download/index.html', download);

// ---------- Links (one page to share in a bio) ----------
const linkRows = [
  ...S.apps.map(a => ({ url: a.open, label: `Open ${a.name}`, sub: a.tagline, icon: `<img src="/${h(a.icon)}" alt="" width="36" height="36">` })),
  { url: '/download/', label: `${L.name} for Windows`, sub: 'Install every app on a PC', icon: ICON.windows },
  ...contacts.map(c => ({ url: c.url, label: c.label, sub: c.value, icon: ICON[c.k] }))
];
mkdirSync(OUT + 'links', { recursive: true });
writeFileSync(OUT + 'links/index.html', page({
  path: '/links/', current: '', title: `${P.name}: links`, description: `Every link for ${P.name}: apps, downloads and contact.`,
  body: `<section class="sec first"><div class="wrap narrow"><div class="links-head"><span class="mono big">${h(P.initials)}</span><h1>${h(P.name)}</h1><p class="muted">${h(P.role)}, ${h(P.place)}</p></div>
  <ul class="links">${linkRows.map(r => `<li><a href="${h(r.url)}" rel="noopener"><span class="li-icon">${r.icon}</span><span><b>${h(r.label)}</b><span class="muted">${h(r.sub)}</span></span></a></li>`).join('')}</ul></div></section>`
}));

// ---------- 404 ----------
writeFileSync(OUT + '404.html', page({ path: '/404.html', title: 'Page not found', description: 'This page does not exist on Felix Freeman Asante\'s website. Go to the home page for his apps, downloads and contact details.', body: `<section class="sec first"><div class="wrap narrow">${sk('pencil', 'lost')}<h1>This page does not exist</h1><p class="lead">The address may be mistyped, or the page has moved.</p><div class="actions"><a class="btn" href="/">Go to the home page</a><a class="btn ghost" href="/download/">Download the apps</a></div></div></section>` }).replace('<link rel="canonical"', '<meta name="robots" content="noindex">\n<link rel="canonical"'));

// ---------- The catalogue LetxCode Apps reads ----------
writeFileSync(OUT + 'apps.json', JSON.stringify({
  schema: 1, updated: BUILT, owner: P.name, site: SITE.url,
  launcher: { name: L.name, repo: L.repo, latest: `${L.repo}/releases/latest/download/latest.json` },
  apps: S.apps.map(a => ({ id: a.id, name: a.name, tagline: a.tagline, colour: a.colour, icon: abs(a.icon.replace(/\.png$/, '.png')), ico: abs(`assets/img/${a.id}.ico`), open: a.open, mirror: a.mirror, version_url: a.version_url, links: a.extra_links || [] }))
}, null, 2));

// ---------- Search engines, app install, host headers ----------
writeFileSync(OUT + 'robots.txt', `User-agent: *\nAllow: /\nSitemap: ${abs('sitemap.xml')}\n`);
writeFileSync(OUT + 'sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['/', '/download/', '/links/'].map(u => `  <url><loc>${abs(u)}</loc><lastmod>${BUILT}</lastmod></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(OUT + 'version.json', JSON.stringify({ app: P.name, version: VERSION }) + '\n');   // the apps hub and the nightly check read it
writeFileSync(OUT + 'manifest.webmanifest', JSON.stringify({ name: P.name, short_name: P.short, start_url: '/', display: 'standalone', background_color: '#f5f7fb', theme_color: '#14213d', icons: [{ src: '/assets/img/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/assets/img/icon-512.png', sizes: '512x512', type: 'image/png' }] }, null, 2));
cpSync(ROOT + 'src/favicon.svg', OUT + 'favicon.svg'); cpSync(ROOT + 'src/favicon.ico', OUT + 'favicon.ico');
writeFileSync(OUT + '_headers', `/*
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Content-Security-Policy: default-src 'self'; img-src 'self' data:; media-src 'self'; style-src 'self'; script-src 'self'; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'
/assets/*
  Cache-Control: public, max-age=604800
/apps.json
  Access-Control-Allow-Origin: *
  Cache-Control: public, max-age=300
`);
console.log(`built ${VERSION}: ${S.apps.length} apps, ${S.work.length} works, ${contacts.length} ways to reach you`);
