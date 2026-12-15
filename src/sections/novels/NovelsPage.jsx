import React from 'react';
import { novels } from '../../site.config.js';
import { books } from '../../data/novels.json';
import './bookcase.css';

export function NovelList() {
  return <div id="books" className="bookcase">
    <i className="frame-post frame-post-left" aria-hidden="true" />
    <i className="frame-post frame-post-right" aria-hidden="true" />
    {novels.map(novel => <section className="bookcase-row" key={novel.id} aria-label={novel.title}>
      {novel.id === 'trilogy' ? books.map(book =>
        <a key={book.slug} className="book-slot" data-book={book.slug} href={`/novels/${book.slug}/index.html`}>
          <span className="book-spine" data-book={book.slug}><span>{book.title}</span></span>
        </a>
      ) : <a className="book-slot" href={novel.href}><span className="book-spine"><span>{novel.title}</span></span></a>}
    </section>)}
    <div className="bookcase-row empty-shelf" aria-hidden="true" />
    <nav className="shelf-rail" aria-label="书架操作">
      <a href="/trilogy/#feedback">读者反馈</a>
      <a href="/">返回首页</a>
    </nav>
  </div>;
}

export function NovelsPage() {
  return <main className="home-tiles directory" data-section="novels">
    <h1 className="visually-hidden">小说</h1>
    <NovelList />
  </main>;
}
