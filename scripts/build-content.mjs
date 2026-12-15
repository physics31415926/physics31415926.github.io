import { readFile, writeFile, mkdir, readdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// 正文来自私有仓库 physics31415926/mybook，不放在本仓库里。
// 本地构建：把 mybook 放到 .content/（或用 CONTENT_DIR 指定三部曲目录）。
// CI：部署流程用只读 deploy key 把 mybook 检出到 .content/。
const contentDir = path.resolve(root, process.env.CONTENT_DIR || path.join('.content', '科幻小说', '三部曲'));
const dataDir = path.join(root, 'src', 'data');
const chapterDataDir = path.join(dataDir, 'chapters');
const books = [
  { slug: 'ecliptic', source: '黄道314.159号', title: '黄道314.159号', number: '01', question: '要不要改变？', description: '当太阳的未来不再可靠，AI 架构师、基因改造者与哲学教授，走向三条不同的道路。', tags: ['选择', '人工智能', '人类进化'], symbol: 'π', english: 'THE CHOICE', coverClass: '' },
  { slug: 'shoreless', source: '无岸之海', title: '无岸之海', number: '02', question: '改变之后，如何共处？', description: '一个近乎完美的世界，一艘驶离地球的飞船。距离拉开之后，人们重新追问连接与自我的边界。', tags: ['连接', '记忆', '自我'], symbol: '≈', english: 'THE CONNECTION', coverClass: 'two' },
  { slug: 'horizon', source: '视界', title: '视界', number: '03', question: '文明如何延续？', description: '遥远未来的边界探测站，捕捉到一个不该出现的信号。不同的存在方式，开始尝试理解彼此。', tags: ['时间', '文明', '存在'], symbol: '∿', english: 'THE HORIZON', coverClass: 'three' },
];

const escapeHtml = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#x27;');
const inline = s => escapeHtml(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>');

// 只统计正文：汉字逐字、英文逐词；标题、排版标记、数字和标点不单独计数。
function countWords(text) {
  const body = text.replace(/^[^\S\r\n]*#{1,2}[^\S\r\n]+[^\r\n]*/gm, '');
  return (body.match(/\p{Script=Han}|[A-Za-z]+(?:['’][A-Za-z]+)*/gu) || []).length;
}

// 把章节 Markdown 转成阅读页 HTML。支持 # / ## 标题、--- 分隔线、> 终端记录和普通段落。
function markdown(text) {
  const out = [], para = [], quote = [];
  const flush = () => {
    if (para.length) {
      const value = para.join(' ');
      out.push(`<p>${inline(value.replace(/"([^"\n]+)"/g, '“$1”'))}</p>`);
      para.length = 0;
    }
    if (quote.length) {
      out.push(...quote.map(q => `<p>${inline(q.replace(/"([^"\n]+)"/g, '“$1”'))}</p>`));
      quote.length = 0;
    }
  };
  const lines = text.split(/\r\n|\r|\n/);
  if (lines.at(-1) === '') lines.pop();
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) {
      // 终端记录中间的空行不拆成多个卡片；普通段落前的空行照常分段。
      let j = i + 1;
      while (j < lines.length && !lines[j].trim()) j++;
      if (quote.length && j < lines.length && lines[j].trim().startsWith('>')) { i = j - 1; continue; }
      flush();
      continue;
    }
    if (line.startsWith('# ')) { flush(); out.push(`<h1>${inline(line.slice(2))}</h1>`); }
    else if (line.startsWith('## ')) { flush(); out.push(`<h2>${inline(line.slice(3))}</h2>`); }
    else if (line === '---') { flush(); out.push('<hr>'); }
    else if (line.startsWith('>')) { if (para.length) flush(); quote.push(line.slice(1).trim()); }
    else { if (quote.length) flush(); para.push(line); }
  }
  flush();
  return out.join('\n');
}

try { await readdir(contentDir); }
catch { throw new Error(`找不到正文目录 ${contentDir}。请把私有仓库 mybook 检出到 .content/，或用 CONTENT_DIR 指定三部曲目录。`); }

await rm(chapterDataDir, { recursive: true, force: true });
await mkdir(chapterDataDir, { recursive: true });
for (const book of books) {
  const directory = path.join(contentDir, book.source);
  const sources = (await readdir(directory)).filter(name => /^第.*\.md$/.test(name)).sort();
  if (!sources.length) throw new Error(`${directory} 里没有章节文件`);
  const chapters = [];
  let wordCount = 0;
  for (const [index, sourceName] of sources.entries()) {
    const filename = `${String(index + 1).padStart(2, '0')}.html`;
    const text = (await readFile(path.join(directory, sourceName), 'utf8')).replace(/^\uFEFF/, '');
    wordCount += countWords(text);
    const prose = markdown(text);
    const match = prose.match(/^<h1>([\s\S]*?)<\/h1>([\s\S]*)$/);
    if (!match) throw new Error(`${book.source}/${sourceName} 第一行必须是 "# 章节标题"`);
    const title = match[1].replace(/<[^>]*>/g, '').replaceAll('&quot;', '"').replaceAll('&amp;', '&');
    const revision = createHash('sha256').update(match[2]).digest('hex').slice(0, 12);
    const chapter = { file: filename, title, label: title, revision };
    chapters.push(chapter);
    const output = path.join(chapterDataDir, book.slug, `${filename}.json`);
    await mkdir(path.dirname(output), { recursive: true });
    await writeFile(output, JSON.stringify({ ...chapter, html: match[2] }), 'utf8');
  }
  delete book.source;
  book.wordCount = wordCount;
  book.chapters = chapters;
}
await writeFile(path.join(dataDir, 'novels.json'), JSON.stringify({ books }), 'utf8');
console.log(`Prepared compact metadata for ${books.length} books and split content for ${books.reduce((sum, book) => sum + book.chapters.length, 0)} chapters.`);
