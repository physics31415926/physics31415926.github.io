import React from 'react';
import { hydrateRoot } from 'react-dom/client';
import { HomePage } from './pages/HomePage.jsx';
import { NovelsPage } from './sections/novels/NovelsPage.jsx';
import { ProjectsPage } from './sections/projects/ProjectsPage.jsx';
import { books, TrilogyPage, BookIndexPage, ReaderPage } from './sections/trilogy/pages.jsx';
import './style.css';
import './site-fonts.css';
import './reader-fonts.css';

export function App({ page }) {
  if (page.type === 'novels') return <NovelsPage />;
  if (page.type === 'projects') return <ProjectsPage />;
  if (page.type === 'trilogy') return <TrilogyPage initialBook={page.initialBook} initialChapter={page.initialChapter} />;
  if (page.type === 'book') return <BookIndexPage book={page.book} />;
  if (page.type === 'chapter') return <ReaderPage book={page.book} chapter={page.chapter} />;
  return <HomePage />;
}

function trilogyPage(search) {
  const params = new URLSearchParams(search);
  const book = params.get('book');
  const chapter = params.get('chapter');
  return {
    type: 'trilogy',
    initialBook: books.some(item => item.slug === book) ? book : 'series',
    initialChapter: book && chapter && /^\d{1,3}$/.test(chapter) ? `第 ${Number(chapter)} 章` : '',
  };
}

export function resolvePage(pathname, search = '') {
  if (/^\/novels\/?(index\.html)?$/.test(pathname)) return { type: 'novels' };
  if (/^\/projects\/?(index\.html)?$/.test(pathname)) return { type: 'projects' };
  if (/^\/trilogy\/?(index\.html)?$/.test(pathname)) return trilogyPage(search);
  const match = pathname.match(/^\/novels\/([^/]+)\/(index\.html|\d{2}\.html)?$/);
  if (!match) return { type: 'home' };
  const book = books.find(item => item.slug === match[1]);
  if (!book) return { type: 'home' };
  if (!match[2] || match[2] === 'index.html') return { type: 'book', book };
  const chapter = book.chapters.find(item => item.file === match[2]);
  return chapter ? { type: 'chapter', book, chapter } : { type: 'book', book };
}

// 旧版首页上的反馈表单和三部曲列表已移到 /trilogy/，保留旧链接可用。
function redirectLegacyHomeLinks() {
  const { pathname, search, hash } = window.location;
  if (/^\/trilogy(?:\/index\.html|\/)?$/.test(pathname) && hash !== '#feedback' && !new URLSearchParams(search).has('book')) {
    window.location.replace('/novels/#books');
    return true;
  }
  if (pathname !== '/' && pathname !== '/index.html') return false;
  if (hash === '#projects') { window.location.replace('/projects/'); return true; }
  const params = new URLSearchParams(search);
  if (hash === '#feedback' || params.has('book')) {
    window.location.replace(`/trilogy/${search}#feedback`);
    return true;
  }
  return false;
}

if (typeof document !== 'undefined') {
  const mount = document.getElementById('root');
  if (mount && !redirectLegacyHomeLinks()) hydrateRoot(mount, <App page={resolvePage(window.location.pathname, window.location.search)} />);
}
