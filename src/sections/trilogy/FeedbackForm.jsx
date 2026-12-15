import React, { useEffect, useRef, useState } from 'react';
import { books } from '../../data/novels.json';

const FEEDBACK_ENDPOINT = 'https://formsubmit.co/ajax/lingxiaowang31415926@gmail.com';

export function FeedbackForm({ initialBook = 'series', initialChapter = '' }) {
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
    if (chapter && /^\d{1,3}$/.test(chapter)) setChapterText(`第 ${Number(chapter)} 章`);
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
          <label>评价的作品<select name="作品" value={selectedBook === 'series' ? 'series' : (books.find(book => book.slug === selectedBook)?.title || 'series')} onChange={event => { const chosen = books.find(book => book.title === event.target.value); setSelectedBook(chosen?.slug || 'series'); }} required><option value="series">三部曲整体</option>{books.map(book => <option value={book.title} key={book.slug}>{book.title}</option>)}</select></label>
          <label>读到哪里了？（选填）<input name="章节" maxLength="100" value={chapterText} onChange={event => setChapterText(event.target.value)} placeholder="例如：第一部第 8 章" /></label>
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
