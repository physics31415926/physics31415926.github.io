import React from 'react';
import { novels } from '../../site.config.js';
import { TileDirectory } from '../../components/TileDirectory.jsx';
import { books } from '../../data/novels.json';

export function NovelList() {
  return <div id="books" className="bookcase">
    {novels.map(novel => <section className="bookcase-row" key={novel.id} aria-label={novel.title}>
      {novel.id === 'trilogy' ? books.map(book =>
        <a key={book.slug} className="book-spine" data-book={book.slug} href={`/novels/${book.slug}/index.html`}>
          <span>{book.title}</span>
        </a>
      ) : <a className="book-spine" href={novel.href}><span>{novel.title}</span></a>}
    </section>)}
    <div className="bookcase-row empty-shelf" aria-hidden="true" />
  </div>;
}

export function NovelsPage() {
  return <TileDirectory title="小说" section="novels" action={{ href: '/trilogy/#feedback', title: '读者反馈' }}><NovelList /></TileDirectory>;
}
