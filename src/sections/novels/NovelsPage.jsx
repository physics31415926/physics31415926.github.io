import React from 'react';
import { novels } from '../../site.config.js';
import { TileDirectory } from '../../components/TileDirectory.jsx';
import { books } from '../../data/novels.json';

// 小说栏目首页：列出所有作品，每部作品链接到自己的页面。
export function NovelList() {
  if (!novels.length) return <p className="empty-note">暂无内容</p>;
  return novels.map(novel => novel.id === 'trilogy' ? <section id="books" className="directory-panel fiction-panel" key={novel.id}>
    <span className="eyebrow">小说 / Fiction</span>
    <h2>{novel.title}</h2>
    <div className="book-tiles">{books.map(book => <a className="mini-tile" key={book.slug} href={`/novels/${book.slug}/index.html`}>
      <span className="eyebrow">{book.number} / {book.chapters.length} 章</span>
      <strong>{book.title}</strong><span>章节目录 →</span>
    </a>)}</div>
    <a className="text-link" href="/trilogy/#feedback">系列读者反馈 ↗</a>
  </section> : <a className="project" href={novel.href} key={novel.id}>
    <span className="project-name">{novel.title} →</span>
    {novel.description && <span className="project-description">{novel.description}</span>}
  </a>);
}

export function NovelsPage() {
  return <TileDirectory title="小说"><NovelList /></TileDirectory>;
}
