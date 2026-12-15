import React, { useEffect, useRef, useState } from 'react';
import { books } from '../../data/novels.json';

import { FeedbackForm } from './FeedbackForm.jsx';

export { books };

const chapterName = title => title.replace(/^第[〇零一二三四五六七八九十百两\d]+章\s*/u, '').trim() || title;

export function TrilogyPage({ initialBook, initialChapter }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const book = mounted ? books.find(item => item.slug === initialBook) : null;
  const chapter = book?.chapters[Number(initialChapter?.match(/\d+/)?.[0]) - 1];
  return <main className="reading-shell feedback-page"><h1 className="visually-hidden">三部曲读者反馈</h1>
    <FeedbackForm key={book?.slug || 'series'} book={book} chapter={chapter} />
    <a className="reading-link" href={chapter ? `/novels/${book.slug}/${chapter.file}` : '/novels/'}>{chapter ? '← 返回本章' : '← 返回小说'}</a>
  </main>;
}

export function BookIndexPage({ book }) {
  return <main className="reading-shell book-index">
    <section className="contents-page" data-book={book.slug}>
      <h1>{book.title}</h1>
      <ol className="contents-list" aria-label="章节目录">
        {book.chapters.map((chapter, index) => <li key={chapter.file}>
          <a href={`/novels/${book.slug}/${chapter.file}`}>
            <span className="contents-number">{String(index + 1).padStart(2, '0')}</span>
            <span>{chapterName(chapter.label)}</span>
          </a>
        </li>)}
      </ol>
      <a className="contents-back" href="/novels/">← 返回书架</a>
    </section>
  </main>;
}
export function ReaderPage({ book, chapter }) {
  const [fontSize, setFontSize] = useState(19);
  const [progress, setProgress] = useState(0);
  const [resume, setResume] = useState(0);
  const [chapterHtml, setChapterHtml] = useState(chapter.html || '');
  const [chapterStatus, setChapterStatus] = useState(chapter.html ? 'ready' : 'loading');
  const articleRef = useRef(null);
  const key = `physics-pi:${book.slug}:${chapter.file}`;
  const index = book.chapters.findIndex(item => item.file === chapter.file);
  const previous = book.chapters[index - 1];
  const next = book.chapters[index + 1];

  useEffect(() => {
    if (chapterHtml) return undefined;
    const controller = new AbortController();
    fetch(`/novels/${book.slug}/${chapter.file}.json?v=${chapter.revision}`, { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error('chapter unavailable');
        return response.json();
      })
      .then(data => {
        const body = new DOMParser().parseFromString(data.html, 'text/html').body;
        for (const quote of body.querySelectorAll('blockquote')) quote.replaceWith(...quote.childNodes);
        for (const paragraph of body.querySelectorAll('.dialogue')) paragraph.classList.remove('dialogue');
        setChapterHtml(body.innerHTML); setChapterStatus('ready');
      })
      .catch(error => { if (error.name !== 'AbortError') setChapterStatus('error'); });
    return () => controller.abort();
  }, [book.slug, chapter.file, chapter.revision, chapterHtml]);

  useEffect(() => {
    if (chapterStatus !== 'ready') return undefined;
    const saved = Number(localStorage.getItem(key) || 0);
    setResume(saved);
    if (saved > 0 && articleRef.current) articleRef.current.scrollTop = saved;
    const element = articleRef.current;
    if (!element) return undefined;
    let ticking = false;
    const update = () => {
      const max = element.scrollHeight - element.clientHeight;
      const pct = max > 0 ? Math.min(100, Math.round(element.scrollTop / max * 100)) : 0;
      setProgress(pct);
      localStorage.setItem(key, String(element.scrollTop));
      ticking = false;
    };
    const onScroll = () => { if (!ticking) { requestAnimationFrame(update); ticking = true; } };
    element.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => element.removeEventListener('scroll', onScroll);
  }, [key, chapterStatus]);

  function jumpToSaved() {
    if (articleRef.current) articleRef.current.scrollTo({ top: resume, behavior: 'smooth' });
  }

  const chapterNumber = String(index + 1).padStart(2, '0');
  const minutes = Math.max(5, Math.round(book.wordCount / 2000) * 5);
  const duration = [Math.floor(minutes / 60) && `${Math.floor(minutes / 60)} 小时`, minutes % 60 && `${minutes % 60} 分钟`].filter(Boolean).join(' ');
  return <main className="reading-shell chapter-shell" data-book={book.slug}>
    <div className="reading-tools"><div><strong>{book.title}</strong><div className="reading-label">第 {index + 1} 章 / 共 {book.chapters.length} 章 · 已读 {progress}%</div></div><div className="reader-controls"><button type="button" aria-label="缩小字号" onClick={() => setFontSize(size => Math.max(16, size - 1))}>A−</button><button type="button" aria-label="放大字号" onClick={() => setFontSize(size => Math.min(24, size + 1))}>A+</button>{resume > 200 && <button type="button" onClick={jumpToSaved}>继续上次阅读</button>}</div>
    <small className="book-stats">全书约 {(book.wordCount / 10000).toFixed(1)} 万字 · 预计阅读 {duration}</small>
    <div className="reading-progress" aria-hidden="true"><span style={{ transform: `scaleX(${progress / 100})` }} /></div></div>
    <article className="reader prose" ref={articleRef} style={{ '--reader-font-size': `${fontSize}px` }}>
      <h1>{chapterName(chapter.title)}</h1>
      {chapterStatus === 'loading' && <p className="reader-loading" role="status">正在载入本章…</p>}
      {chapterStatus === 'error' && <p className="reader-loading" role="alert">本章暂时无法载入，请刷新重试。</p>}
      {chapterStatus === 'ready' && <div className="prose-content" dangerouslySetInnerHTML={{ __html: chapterHtml }} />}
    </article>
    <a className="reading-link reader-feedback-tile" href={`/trilogy/?book=${book.slug}&chapter=${chapterNumber}#feedback`}>提交本章反馈 →</a>
    <nav className="reading-links" aria-label="阅读操作">{previous && <a className="reading-link" href={`/novels/${book.slug}/${previous.file}`}>← 上一章</a>}<a className="reading-link" href={`/novels/${book.slug}/index.html`}>章节目录</a>{next && <a className="reading-link" href={`/novels/${book.slug}/${next.file}`}>下一章 →</a>}</nav>
  </main>;
}
