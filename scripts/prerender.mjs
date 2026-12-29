// Turns the client build into one static HTML file per route, plus 404.html
// and sitemap.xml. Runs as the last step of `npm run build`.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { ROUTES, SITE_URL, getSeo, render } from '../dist-ssr/entry-server.js';

const template = await readFile('dist/index.html', 'utf8');
const manifest = JSON.parse(await readFile('dist/.vite/manifest.json', 'utf8'));

const PAGE_MODULES = {
  '/': ['src/pages/Home.jsx', 'src/components/sections/StorytellingSection.jsx'],
  '/portfolio': ['src/pages/Portfolio.jsx'],
  '/about': ['src/pages/About.jsx'],
  '/services': ['src/pages/Services.jsx'],
  '/contact': ['src/pages/Contact.jsx'],
  '/privacy': ['src/pages/Privacy.jsx'],
};

const escape = (s) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function preloads(route) {
  const files = new Set();
  const visit = (key) => {
    const entry = manifest[key];
    if (!entry) throw new Error(`${key} is not in the build manifest`);
    if (files.has(entry.file)) return;
    files.add(entry.file);
    entry.imports?.forEach(visit);
  };
  (PAGE_MODULES[route] ?? ['src/pages/ReelPage.jsx']).forEach(visit);
  return [...files]
    .filter((file) => !template.includes(file))
    .map((file) => `<link rel="modulepreload" crossorigin href="/${file}">`);
}

function head({ title, description, canonical, image, noindex, jsonLd }, route) {
  const ld = JSON.stringify({ '@context': 'https://schema.org', '@graph': jsonLd }).replace(/</g, '\\u003c');
  return [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}">`,
    `<meta name="robots" content="${noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}">`,
    `<link rel="canonical" href="${escape(canonical ?? SITE_URL + '/')}">`,
    `<meta property="og:title" content="${escape(title)}">`,
    `<meta property="og:description" content="${escape(description)}">`,
    `<meta property="og:url" content="${escape(canonical ?? SITE_URL + '/')}">`,
    `<meta property="og:image" content="${escape(image)}">`,
    `<script type="application/ld+json" id="json-ld">${ld}</script>`,
    ...(noindex ? [] : preloads(route)),
  ]
    .filter((tag) => !(noindex && tag.startsWith('<link rel="canonical"')))
    .join('\n    ');
}

function fill(html, start, end, content) {
  const from = html.indexOf(start);
  const to = html.indexOf(end, from);
  if (from < 0 || to < 0) throw new Error(`index.html is missing ${start} … ${end}`);
  return html.slice(0, from) + content + html.slice(to + end.length);
}

async function write(route, file) {
  const body = await render(route);
  let html = fill(template, '<!--seo-->', '<!--/seo-->', head(getSeo(route), route));
  html = fill(html, '<div id="root">', '</div>', `<div id="root">${body}</div>`);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html);
}

await Promise.all([
  ...ROUTES.map((route) => write(route, `dist${route === '/' ? '' : route}/index.html`)),
  write('/404', 'dist/404.html'),
]);

await writeFile(
  'dist/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${ROUTES.map((route) => `  <url><loc>${getSeo(route).canonical}</loc></url>`).join('\n')}
</urlset>
`
);

await rm('dist/.vite', { recursive: true });
await rm('dist-ssr', { recursive: true });
console.log(`Prerendered ${ROUTES.length} pages, 404.html and sitemap.xml`);
