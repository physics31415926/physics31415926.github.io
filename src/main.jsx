import React, { useEffect, useRef, useState } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { books } from './data/novels.json';
import './style.css';

const FEEDBACK_ENDPOINT = 'https://formsubmit.co/ajax/lingxiaowang31415926@gmail.com';

function SiteHeader() {
  return <header className="site-header wrap">
    <a className="brand" href="/" aria-label="Physics π 首页">Physics <span>π</span></a>
    <nav aria-label="主导航"><a href="/#trilogy">三部曲</a><a href="/#feedback">评价与建议</a></nav>
  </header>;
}

function SiteFooter() {
  return <footer className="site-footer wrap"><span>© 2026 physics31415926</span><span>时间向前，问题仍在。</span></footer>;
}

function BookCover({ book }) {
  return <div className={`cover ${book.coverClass}`} aria-hidden="true">
    <span className="cover-number">TRILOGY / {book.number}</span>
    <span className="cover-symbol">{book.symbol}</span>
    <span className="cover-name">{book.english}</span>
  </div>;
}

function FeedbackForm({ initialBook = 'series', initialChapter = '' }) {
  const [status, setStatus] = useState('提交时会显示处理状态。');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [selectedBook, setSelectedBook] = useState(initialBook);
  const [chapterText, setChapterText] = useState(initialChapter);
  const formRef = useRef(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const book = params.get('book');
    const chapter = params.get('chapter');
    if (book && books.some(item => item.slug === book)) setSelectedBook(book);
    if (chapter && /^\\d{1,3}$/.test(chapter)) setChapterText(`第 ${Number(chapter)} 章`);
  }, []);

  async function submit(event) {
    event.preventDefault();
    if (sending) return;
    setSending(true);
    setStatus('正在处理，请稍候。请勿重复提交。');
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(FEEDBACK_ENDPOINT, {
        method: 'POST',
        body: new FormData(formRef.current),
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });
      let result = {};
      try { result = await response.json(); } catch { /* handled below */ }
      if (!response.ok || !(result.success === true || result.success === 'true')) {
        setStatus('提交未能完成，请检查填写内容或稍后重试。表单内容仍保留。');
        return;
      }
      setSent(true);
      setStatus('感谢你的反馈，已收到提交。');
      formRef.current.reset();
    } catch (error) {
      setStatus(error.name === 'AbortError'
        ? '等待时间较长，暂未收到确认。请稍后再试；表单内容仍保留。'
        : '暂时无法完成提交，请稍后重试。表单内容仍保留。');
    } finally {
      window.clearTimeout(timeout);
      setSending(false);
    }
  }

  return <section className="section feedback-section" id="feedback">
    <div className="section-heading"><h2>把你的想法留在这里</h2><span className="eyebrow">Reader feedback</span></div>
    <div className="feedback-grid">
      <div className="feedback-copy">
        <p>哪里让你停下来想了想？哪里让你失去了耐心？人物、节奏、设定或某一句话，都可以成为修改的起点。</p>
        <blockquote>一个具体的阅读感受，<br />比一个分数更有帮助。</blockquote>
        <p>可以留下整体评价，也欢迎指出具体章节的逻辑问题、文字错误或修改建议。反馈不会公开展示。</p>
      </div>
      <form ref={formRef} onSubmit={submit} action={FEEDBACK_ENDPOINT} method="POST">
        <input type="hidden" name="_subject" value="Physics π · 三部曲读者反馈" />
        <input type="hidden" name="_template" value="table" />
        <input type="hidden" name="_captcha" value="false" />
        <label className="honeypot" aria-hidden="true">Leave empty<input name="_honey" tabIndex="-1" autoComplete="off" /></label>
        <div className="form-row">
          <label>评价的作品<select name="作品" value={selectedBook === 'series' ? 'series' : (books.find(book => book.slug === selectedBook)?.title || 'series')} onChange={event => { const chosen=books.find(book=>book.title===event.target.value); setSelectedBook(chosen?.slug||'series'); }} required><option value="series">三部曲整体</option>{books.map(book => <option value={book.title} key={book.slug}>{book.title}</option>)}</select></label>
          <label>读到哪里了？（选填）<input name="章节" maxLength="100" value={chapterText} onChange={event=>setChapterText(event.target.value)} placeholder="例如：第一部第 8 章" /></label>
        </div>
        <div className="form-row">
          <label>整体感受<select name="整体感受" defaultValue="未评分"><option value="未评分">暂不评分</option><option>5 · 非常喜欢</option><option>4 · 喜欢</option><option>3 · 一般</option><option>2 · 有待改进</option><option>1 · 不太喜欢</option></select></label>
          <label>反馈类型<select name="反馈类型"><option>阅读感受</option><option>剧情与人物</option><option>世界观与逻辑</option><option>文字纠错</option><option>网站阅读体验</option><option>其他建议</option></select></label>
        </div>
        <label>评价或建议 <span aria-hidden="true">*</span><textarea name="评价与建议" required maxLength="10000" placeholder="可以写具体章节、原句，以及你希望怎样调整。" /></label>
        <div className="form-row">
          <label>称呼（选填）<input name="称呼" maxLength="80" autoComplete="nickname" placeholder="也可以匿名" /></label>
          <label>你的邮箱（选填，便于回复）<input name="email" type="email" maxLength="254" autoComplete="email" placeholder="you@example.com" /></label>
        </div>
        <label className="consent"><input type="checkbox" required /><span>我同意将填写的内容交由反馈服务处理。填写联系邮箱仅用于就本次反馈回复。</span></label>
        <div><button className="button" type="submit" disabled={sending || sent}>{sending ? '正在发送…' : sent ? '已收到' : '发送评价与建议 ↗'}</button></div>
        <p className="form-status" role="status" aria-live="polite">{status}</p>
      </form>
    </div>
  </section>;
}

function HomePage({ initialBook, initialChapter }) {
  return <>
    <SiteHeader />
    <main className="wrap">
      <section className="hero hero-home">
        <p className="eyebrow">Science fiction / A trilogy</p>
        <h1>当我们改变，<br /><span>什么仍是我们？</span></h1>
        <p className="intro">从近未来的选择，到遥远文明的边界。三个相连的故事，追问人工智能、人类进化与文明延续，也追问每一种选择中，具体的人要付出什么。</p>
        <div className="actions"><a className="button" href="/novels/ecliptic/01.html">从第一部读起 ↗</a><a className="text-link" href="#trilogy">浏览三部曲 ↓</a></div>
        <div className="hero-orbit" aria-hidden="true"><span>π</span><i /><b /></div>
      </section>
      <p className="pi">π = 3.141592653589793238462643383279… / 永远在路上</p>
      <section id="trilogy" className="section">
        <div className="section-heading"><h2>三部曲</h2><span className="eyebrow">01 → 02 → 03 / 阅读顺序</span></div>
        <div className="books">{books.map(book => <article className="book" key={book.slug}>
          <BookCover book={book} />
          <div className="book-content"><h3>{book.title}</h3><div className="question">{book.question}</div><p>{book.description}</p><p className="tags">{book.tags.join(' · ')} · {book.chapters.length} 章</p>
            <div className="actions"><a className="button" href={`/novels/${book.slug}/01.html`}>开始阅读 ↗</a><a className="text-link" href={`/novels/${book.slug}/index.html`}>章节目录</a></div>
          </div>
        </article>)}</div>
      </section>
      <FeedbackForm initialBook={initialBook} initialChapter={initialChapter} />
    </main>
    <SiteFooter />
  </>;
}

function BookIndexPage({ book }) {
  return <><SiteHeader /><main className="wrap book-index">
    <section className="book-intro"><p className="eyebrow">Trilogy / {book.number}</p><h1>{book.title}</h1><p className="question">{book.question}</p><p>{book.description}</p><p className="reading-label">{book.chapters.length} 章 · 建议按三部顺序阅读</p><div className="actions"><a className="button" href={`/novels/${book.slug}/01.html`}>从第一章开始 →</a><a className="text-link" href="/#trilogy">返回系列</a></div></section>
    <section className="section"><div className="section-heading"><h2>章节目录</h2><span className="eyebrow">Contents</span></div><ol className="toc">{book.chapters.map(chapter => <li key={chapter.file}><a href={`/novels/${book.slug}/${chapter.file}`}>{chapter.label}</a></li>)}</ol></section>
  </main><SiteFooter /></>;
}

function ReaderPage({ book, chapter }) {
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

  return <><SiteHeader /><main className="wrap reader-layout">
    <div className="reader-topline"><a href={`/novels/${book.slug}/index.html`}>← {book.title} / 章节目录</a><span>{book.number} / {String(index + 1).padStart(2, '0')} · 共 {book.chapters.length} 章</span></div>
    <div className="reading-progress" aria-label={`本章阅读进度 ${progress}%`}><span style={{ transform: `scaleX(${progress / 100})` }} /></div>
    <div className="reader-toolbar"><span className="reading-label">{chapter.label}</span><div className="reader-controls"><button type="button" aria-label="缩小字号" onClick={() => setFontSize(size => Math.max(16, size - 1))}>A−</button><button type="button" aria-label="放大字号" onClick={() => setFontSize(size => Math.min(24, size + 1))}>A+</button>{resume > 200 && <button type="button" onClick={jumpToSaved}>继续上次阅读</button>}</div></div>
    <article className="reader prose" ref={articleRef} style={{ '--reader-font-size': `${fontSize}px` }}>
      <h1>{chapter.title}</h1>
      {chapterStatus === 'loading' && <p className="reader-loading" role="status">正在载入本章…</p>}
      {chapterStatus === 'error' && <p className="reader-loading" role="alert">本章暂时无法载入，请刷新重试。</p>}
      {chapterStatus === 'ready' && <div className="prose-content" dangerouslySetInnerHTML={{ __html: chapterHtml }} />}
    </article>
    <nav className="chapter-nav" aria-label="章节导航">{previous ? <a href={`/novels/${book.slug}/${previous.file}`}>← 上一章</a> : <span>第一章</span>}<a href={`/novels/${book.slug}/index.html`}>章节目录</a>{next ? <a href={`/novels/${book.slug}/${next.file}`}>下一章 →</a> : <span>本部完</span>}</nav>
    <p className="chapter-feedback"><a href={`/?book=${book.slug}&chapter=${String(index + 1).padStart(2, '0')}#feedback`}>对这一章提建议 ↗</a></p>
  </main><SiteFooter /></>;
}

export function App({ page }) {
  if (page.type === 'book') return <BookIndexPage book={page.book} />;
  if (page.type === 'chapter') return <ReaderPage book={page.book} chapter={page.chapter} />;
  return <HomePage initialBook={page.initialBook} initialChapter={page.initialChapter} />;
}

export function resolvePage(pathname, search = '') {
  const match = pathname.match(/^\/novels\/([^/]+)\/(index\.html|\d{2}\.html)?$/);
  if (!match) {
    const params = new URLSearchParams(search);
    const book = params.get('book');
    const chapter = params.get('chapter');
    return { type: 'home', initialBook: books.some(item => item.slug === book) ? book : 'series', initialChapter: book && chapter ? `第 ${Number(chapter)} 章` : '' };
  }
  const book = books.find(item => item.slug === match[1]);
  if (!book) return { type: 'home' };
  if (!match[2] || match[2] === 'index.html') return { type: 'book', book };
  const chapter = book.chapters.find(item => item.file === match[2]);
  return chapter ? { type: 'chapter', book, chapter } : { type: 'book', book };
}

if (typeof document !== 'undefined') {
  const mount = document.getElementById('root');
  if (mount) hydrateRoot(mount, <App page={resolvePage(window.location.pathname, window.location.search)} />);
}
