// Checks the built site: every page has a title, description and canonical address, every local link and image
// exists, the catalogue for LetxCode Apps is valid, and no page asks for anything from another site.
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
const D = new URL('../dist/', import.meta.url).pathname;
const pages = []; (function walk(d) { for (const f of readdirSync(d)) { const p = d + f; if (statSync(p).isDirectory()) walk(p + '/'); else if (p.endsWith('.html')) pages.push(p); } })(D);
let bad = 0; const fail = (m) => { bad++; console.log('FAIL', m); };
for (const p of pages) {
  const s = readFileSync(p, 'utf8'), n = p.replace(D, '/');
  if (!/<title>[^<]{10,}<\/title>/.test(s)) fail(`${n}: title`);
  if (!/<meta name="description" content="[^"]{40,}"/.test(s)) fail(`${n}: description`);
  if (!/<link rel="canonical" href="https:\/\//.test(s)) fail(`${n}: canonical`);
  for (const [, u] of s.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) { const f = D + u.slice(1) + (u.endsWith('/') ? 'index.html' : ''); if (!existsSync(f)) fail(`${n}: missing ${u}`); }
  for (const [, u] of s.matchAll(/<(?:script|link|img|video|source)[^>]+(?:src|href)="(https?:[^"]+)"/g)) if (!/rel="canonical"/.test(u)) { if (!s.includes(`rel="canonical" href="${u}"`)) fail(`${n}: loads ${u} from another site`); }
  if (/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(s)) fail(`${n}: emoji`);
}
const cat = JSON.parse(readFileSync(D + 'apps.json', 'utf8'));
if (!cat.apps?.length) fail('apps.json: no apps');
for (const a of cat.apps) for (const k of ['id', 'name', 'open', 'icon', 'ico']) if (!a[k]) fail(`apps.json: ${a.id} has no ${k}`);
for (const a of cat.apps) if (!existsSync(D + 'assets/img/' + a.id + '.ico')) fail(`apps.json: ${a.id}.ico missing`);
if (!/Strict-Transport-Security: max-age=31536000/.test(readFileSync(D + '_headers', 'utf8'))) fail('_headers: phones are not told to keep to https');
if (!existsSync(D + 'version.json')) fail('version.json missing');
console.log(bad ? `${bad} problem(s)` : `checked ${pages.length} pages and the app catalogue: all good`);
process.exit(bad ? 1 : 0);
