import React from 'react';
import { novels } from '../../site.config.js';
import { TileDirectory } from '../../components/TileDirectory.jsx';
import { books } from '../../data/novels.json';

function BookCard({ book }) {
  const minutes = Math.max(5, Math.round(book.wordCount / 400 / 5) * 5);
  const hours = Math.floor(minutes / 60);
  const duration = [hours && `${hours} 小时`, minutes % 60 && `${minutes % 60} 分钟`].filter(Boolean).join(' ');
  return <a className="mini-tile archive-book" data-book={book.slug} href={`/novels/${book.slug}/index.html`}>
    <span className="volume-number">{book.number}</span>
    <div className="volume-details">
      <strong>{book.title}</strong>
      <small>全 {book.chapters.length} 章　约 {(book.wordCount / 10000).toFixed(1)} 万字</small>
      <small>阅读约 {duration}</small>
    </div>
  </a>;
}

export function NovelList() {
  return <div id="books" className="directory-panel fiction-panel">
    <div className="fiction-heading">
      <span className="tile-title">小说</span>
      <span className="tile-english" lang="en">Fiction</span>
      <img className="tile-art" src="/tiles/fiction.svg" alt="" />
    </div>
    {novels.map(novel => <section className="shelf" key={novel.id}>
      {novel.id === 'trilogy' ? <>
        <h2>{novel.title}</h2>
        <div className="book-tiles">{books.map(book => <BookCard key={book.slug} book={book} />)}</div>
      </> : <a className="project" href={novel.href}>{novel.title}</a>}
    </section>)}
    <div className="shelf empty-shelf" aria-hidden="true" />
  </div>;
}

export function NovelsPage() {
  return <TileDirectory title="小说" section="novels" action={{ href: '/trilogy/#feedback', title: '读者反馈' }}><NovelList /></TileDirectory>;
}
