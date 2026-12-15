import React, { useEffect, useRef, useState } from 'react';
import { books } from '../../data/novels.json';
import { Page, Breadcrumb } from '../../components/Layout.jsx';
import { FeedbackForm } from './FeedbackForm.jsx';

export { books };

export function BookCover({ book }) {
  return <div className={`cover ${book.coverClass}`} aria-hidden="true">
    <span className="cover-number">TRILOGY / {book.number}</span>
    <span className="cover-symbol">{book.symbol}</span>
    <span className="cover-name">{book.english}</span>
  </div>;
}

export function BookGrid() {
  return <div className="books">{books.map(book => <article className="book" key={book.slug}>
    <BookCover book={book} />
    <div className="book-content"><h3>{book.title}</h3><div className="question">{book.question}</div><p>{book.description}</p><p className="tags">{book.tags.join(' · ')} · {book.chapters.length} 章</p>
      <div className="actions"><a className="button" href={`/novels/${book.slug}/01.html`}>开始阅读 ↗</a><a className="text-link" href={`/novels/${book.slug}/index.html`}>章节目录</a></div>
    </div>
  </article>)}</div>;
}

export function TrilogyPage({ initialBook, initialChapter }) {
  return <Page current="novels">
    <Breadcrumb items={[{ label: '小说', href: '/novels/' }, { label: '三部曲' }]} />
    <section className="hero hero-home">
      <p className="eyebrow">Science fiction / A trilogy</p>
      <h1>当我们改变，<br /><span>什么仍是我们？</span></h1>
      <p className="intro">从近未来的选择，到遥远文明的边界。三个相连的故事，追问人工智能、人类进化与文明延续，也追问每一种选择中，具体的人要付出什么。</p>
      <div className="actions"><a className="button" href="/novels/ecliptic/01.html">从第一部读起 ↗</a><a className="text-link" href="#books">浏览三部曲 ↓</a></div>
      <div className="hero-orbit" aria-hidden="true"><span>π</span><i /><b /></div>
    </section>
    <p className="pi">π = 3.141592653589793238462643383279… / 永远在路上</p>
    <section id="books" className="section">
      <div className="section-heading"><h2>三部曲</h2><span className="eyebrow">01 → 02 → 03 / 阅读顺序</span></div>
      <BookGrid />
    </section>
    <FeedbackForm initialBook={initialBook} initialChapter={initialChapter} />
  </Page>;
}

export function BookIndexPage({ book }) {
  return <Page current="novels" className="book-index">
    <Breadcrumb items={[{ label: '小说', href: '/novels/' }, { label: '三部曲', href: '/trilogy/' }, { label: book.title }]} />
    <section className="book-intro"><p className="eyebrow">Trilogy / {book.number}</p><h1>{book.title}</h1><p className="question">{book.question}</p><p>{book.description}</p><p className="reading-label">{book.chapters.length} 章 · 建议按三部顺序阅读</p><div className="actions"><a className="button" href={`/novels/${book.slug}/01.html`}>从第一章开始 →</a><a className="text-link" href="/trilogy/#books">返回系列</a></div></section>
    <section className="section"><div className="section-heading"><h2>章节目录</h2><span className="eyebrow">Contents</span></div><ol className="toc">{book.chapters.map(chapter => <li key={chapter.file}><a href={`/novels/${book.slug}/${chapter.file}`}>{chapter.label}</a></li>)}</ol></section>
  </Page>;
}

export function ReaderPage({ book, chapter }) {
  const [fontSize, setFontSize] = useState(18);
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
    fetch(`/novels/${book.slug}/${chapter.file}.json`, { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error('chapter unavailable');
        return response.json();
      })
      .then(data => { setChapterHtml(data.html); setChapterStatus('ready'); })
      .catch(error => { if (error.name !== 'AbortError') setChapterStatus('error'); });
    return () => controller.abort();
  }, [book.slug, chapter.file, chapterHtml]);

  useEffect(() => {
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
  }, [key]);

  function jumpToSaved() {
    if (articleRef.current) articleRef.current.scrollTo({ top: resume, behavior: 'smooth' });
  }

  const chapterNumber = String(index + 1).padStart(2, '0');
  return <Page current="novels" className="reader-layout">
    <div className="reader-topline"><Breadcrumb items={[{ label: '小说', href: '/novels/' }, { label: '三部曲', href: '/trilogy/' }, { label: book.title, href: `/novels/${book.slug}/index.html` }, { label: `第 ${index + 1} 章` }]} /><span>{book.number} / {chapterNumber} · 共 {book.chapters.length} 章</span></div>
    <div className="reading-progress" aria-label={`本章阅读进度 ${progress}%`}><span style={{ transform: `scaleX(${progress / 100})` }} /></div>
    <div className="reader-toolbar"><span className="reading-label">{chapter.label}</span><div className="reader-controls"><button type="button" aria-label="缩小字号" onClick={() => setFontSize(size => Math.max(16, size - 1))}>A−</button><button type="button" aria-label="放大字号" onClick={() => setFontSize(size => Math.min(24, size + 1))}>A+</button>{resume > 200 && <button type="button" onClick={jumpToSaved}>继续上次阅读</button>}</div></div>
    <article className="reader prose" ref={articleRef} style={{ '--reader-font-size': `${fontSize}px` }}>
      <h1>{chapter.title}</h1>
      {chapterStatus === 'loading' && <p className="reader-loading" role="status">正在载入本章…</p>}
      {chapterStatus === 'error' && <p className="reader-loading" role="alert">本章暂时无法载入，请刷新重试。</p>}
      {chapterStatus === 'ready' && <div className="prose-content" dangerouslySetInnerHTML={{ __html: chapterHtml }} />}
    </article>
    <nav className="chapter-nav" aria-label="章节导航">{previous ? <a href={`/novels/${book.slug}/${previous.file}`}>← 上一章</a> : <span>第一章</span>}<a href={`/novels/${book.slug}/index.html`}>章节目录</a>{next ? <a href={`/novels/${book.slug}/${next.file}`}>下一章 →</a> : <span>本部完</span>}</nav>
    <p className="chapter-feedback"><a href={`/trilogy/?book=${book.slug}&chapter=${chapterNumber}#feedback`}>对这一章提建议 ↗</a></p>
  </Page>;
}
