import { readFile, writeFile, mkdir, readdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const novelsDir = path.join(root, 'novels');
const dataDir = path.join(root, 'src', 'data');
const chapterDataDir = path.join(dataDir, 'chapters');
const books = [
  { slug: 'ecliptic', title: '黄道314.159号', number: '01', question: '要不要改变？', description: '当太阳的未来不再可靠，AI 架构师、基因改造者与哲学教授，走向三条不同的道路。', tags: ['选择', '人工智能', '人类进化'], symbol: 'π', english: 'THE CHOICE', coverClass: '' },
  { slug: 'shoreless', title: '无岸之海', number: '02', question: '改变之后，如何共处？', description: '一个近乎完美的世界，一艘驶离地球的飞船。距离拉开之后，人们重新追问连接与自我的边界。', tags: ['连接', '记忆', '自我'], symbol: '≈', english: 'THE CONNECTION', coverClass: 'two' },
  { slug: 'horizon', title: '视界', number: '03', question: '文明如何延续？', description: '遥远未来的边界探测站，捕捉到一个不该出现的信号。不同的存在方式，开始尝试理解彼此。', tags: ['时间', '文明', '存在'], symbol: '∿', english: 'THE HORIZON', coverClass: 'three' },
];

await rm(chapterDataDir, { recursive: true, force: true });
await mkdir(chapterDataDir, { recursive: true });
for (const book of books) {
  const directory = path.join(novelsDir, book.slug);
  const files = (await readdir(directory)).filter(name => /^\d{2}\.html$/.test(name)).sort();
  const chapters = [];
  for (const filename of files) {
    const source = await readFile(path.join(directory, filename), 'utf8');
    const match = source.match(/<div class="prose"><h1>([\s\S]*?)<\/h1>([\s\S]*?)<\/div><nav class="chapter-nav"/);
    if (!match) throw new Error(`Cannot extract chapter prose from ${book.slug}/${filename}`);
    const title = match[1].replace(/<[^>]*>/g, '').replaceAll('&quot;', '"').replaceAll('&amp;', '&');
    const chapter = { file: filename, title, label: title };
    chapters.push(chapter);
    const output = path.join(chapterDataDir, book.slug, `${filename}.json`);
    await mkdir(path.dirname(output), { recursive: true });
    await writeFile(output, JSON.stringify({ ...chapter, html: match[2] }), 'utf8');
  }
  book.chapters = chapters;
}
await writeFile(path.join(dataDir, 'novels.json'), JSON.stringify({ books }), 'utf8');
console.log(`Prepared compact metadata for ${books.length} books and split content for ${books.reduce((sum, book) => sum + book.chapters.length, 0)} chapters.`);
