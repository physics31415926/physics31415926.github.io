import { readFile, writeFile, mkdir, copyFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import novels from '../src/data/novels.json' with { type: 'json' };
const { books } = novels;
import { renderToString } from 'react-dom/server';
import React from 'react';
import { createServer } from 'vite';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const template = await readFile(path.join(dist, 'index.html'), 'utf8');
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
const { App, resolvePage } = await vite.ssrLoadModule('/src/main.jsx');

async function renderRoute(route, relativeFile) {
  const appHtml = renderToString(React.createElement(App, { page: route }));
  const safeData = JSON.stringify(route).replace(/</g, '\\u003c');
  const title = route.type === 'novels' ? '小说 · Physics π' : route.type === 'projects' ? '项目 · Physics π' : route.type === 'trilogy' ? '三部曲 · Physics π' : route.type === 'book' ? `${route.book.title} · 三部曲 · Physics π` : route.type === 'chapter' ? `${route.chapter.title} · ${route.book.title} · Physics π` : 'Physics π';
  const page = template
    .replace(/<title>[^<]*<\/title>/, `<title>${title.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</title>`)
    .replace('<!--app-html-->', appHtml)
    .replace('<!--page-data-->', safeData);
  const destination = path.join(dist, relativeFile);
  await mkdir(path.dirname(destination), { recursive: true });
  await writeFile(destination, page, 'utf8');
}

await renderRoute(resolvePage('/', ''), 'index.html');
await renderRoute(resolvePage('/novels/', ''), 'novels/index.html');
await renderRoute(resolvePage('/projects/', ''), 'projects/index.html');
await renderRoute(resolvePage('/trilogy/', ''), 'trilogy/index.html');
for (const book of books) {
  await renderRoute({ type: 'book', book }, `novels/${book.slug}/index.html`);
  for (const chapter of book.chapters) {
    const destination = `novels/${book.slug}/${chapter.file}`;
    const chapterPath = path.join(root, 'src', 'data', 'chapters', book.slug, `${chapter.file}.json`);
    const chapterData = JSON.parse(await readFile(chapterPath, 'utf8'));
    await renderRoute({ type: 'chapter', book, chapter }, destination);
    const chapterOutput = path.join(dist, 'novels', book.slug, `${chapter.file}.json`);
    await mkdir(path.dirname(chapterOutput), { recursive: true });
    await writeFile(chapterOutput, JSON.stringify(chapterData), 'utf8');
  }
}
await copyFile(path.join(root, 'CNAME'), path.join(dist, 'CNAME'));
await writeFile(path.join(dist, '.nojekyll'), '', 'utf8');
await vite.close();
console.log(`Prerendered homepage, novels page, projects page, trilogy page, ${books.length} book indexes and ${books.reduce((n, book) => n + book.chapters.length, 0)} chapters.`);
