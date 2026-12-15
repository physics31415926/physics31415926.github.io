import { readFile, access } from 'node:fs/promises';
import path from 'node:path';
import novels from '../src/data/novels.json' with { type: 'json' };
const root=path.resolve('dist');
const paths=['index.html','novels/index.html','projects/index.html','trilogy/index.html',...novels.books.flatMap(book=>[`novels/${book.slug}/index.html`,...book.chapters.map(c=>`novels/${book.slug}/${c.file}`)])];
for(const route of paths){
 const text=await readFile(path.join(root,route),'utf8');
 if(/<header\b|<footer\b|class="breadcrumb"/.test(text))throw new Error(`${route}: unexpected site navigation`);
 if(/^novels\/[^/]+\/index\.html$/.test(route)){
   const book=novels.books.find(b=>route===`novels/${b.slug}/index.html`);
   const links=[...text.matchAll(/<a\b[^>]* href="([^"]+)"/g)].map(m=>m[1]);
   const expected=[...book.chapters.map(c=>`/novels/${book.slug}/${c.file}`),'/novels/'];
   if(JSON.stringify(links)!==JSON.stringify(expected))throw new Error(`${route}: unexpected directory links`);
 }
 if(!text.includes('id="root"'))throw new Error(`${route}: missing app root`);
 if(!text.includes('assets/index-'))throw new Error(`${route}: missing React bundle`);
 if((text.match(/<h1\b/g)||[]).length!==1)throw new Error(`${route}: wrong h1 count`);
}
const chapter=await readFile(path.join(root,'novels/ecliptic/01.html'),'utf8');
const shelf=await readFile(path.join(root,'novels/index.html'),'utf8');
if(!shelf.includes('empty-shelf') || /class="tile-title"|万字|预计阅读/.test(shelf))throw new Error('Unexpected bookcase content');
for(const book of novels.books) if(!shelf.includes(`href="/novels/${book.slug}/index.html"><span class="book-spine" data-book="${book.slug}"><span>${book.title}</span>`))throw new Error(`Missing linked spine for ${book.slug}`);
for(const book of novels.books) for(const c of book.chapters){
  const html=await readFile(path.join(root,'novels',book.slug,c.file),'utf8');
  if(!html.includes('预计阅读') || !html.includes((book.wordCount/10000).toFixed(1)))throw new Error(`Missing reader statistics for ${book.slug}`);
 if(/<h1[^>]*>第[^<]{1,6}章/.test(html))throw new Error(`${book.slug}/${c.file}: chapter number repeated in heading`);
 const target=`/trilogy/?book=${book.slug}&amp;chapter=${c.file.slice(0,2)}#feedback`;
 if(!html.includes(`class="reading-link reader-feedback-tile" href="${target}"`))throw new Error(`${book.slug}/${c.file}: feedback tile missing`);
}
for(const b of novels.books) for(const c of b.chapters){
 const {html}=JSON.parse(await readFile(path.join(root,'novels',b.slug,c.file+'.json'),'utf8'));
 if(!c.revision || /<blockquote\b|class="dialogue"/i.test(html))throw new Error(`${b.slug}/${c.file}: obsolete quote markup`);
}
const firstJson=await readFile(path.join(root,'novels/ecliptic/01.html.json'),'utf8');
if(!firstJson.includes('你今天为什么要算那个公式'))throw new Error('chapter content missing');
for(const book of novels.books) for(const c of book.chapters){const j=JSON.parse(await readFile(path.join(root,'novels',book.slug,c.file+'.json'),'utf8'));if(!j.html||!j.title)throw new Error(`${book.slug}/${c.file}: chapter data missing`)}
for(const [route,needle] of [['index.html','href="/projects/"'],['index.html','class="tile"'],['projects/index.html','暂无内容'],['index.html','href="/novels/"'],['novels/index.html','id="books"'],['trilogy/index.html','id="feedback"']]){if(!(await readFile(path.join(root,route),'utf8')).includes(needle))throw new Error(`${route}: missing ${needle}`)}
const homepage=(await readFile(path.join(root,'trilogy/index.html'),'utf8')).replace(/<script[\s\S]*?<\/script>/g,'').replace(/action="[^"]*"/g,'');
for(const privateText of ['Activate Form','FormSubmit','mailto:','lingxiaowang31415926'])if(homepage.includes(privateText))throw new Error(`homepage exposes ${privateText}`);
console.log(`Validated ${paths.length} prerendered routes, 62 lazy chapter payloads, home sections, trilogy feedback form and hidden delivery details.`)
