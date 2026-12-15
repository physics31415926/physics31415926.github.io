import React from 'react';
import { sections } from '../site.config.js';

export function SiteHeader({ current }) {
  return <header className="site-header wrap">
    <a className="brand" href="/" aria-label="Physics π 首页">Physics <span>π</span></a>
    <nav aria-label="主导航">
      <a href="/" aria-current={current === 'home' ? 'page' : undefined}>首页</a>
      {sections.map(section => <a key={section.id} href={section.href} aria-current={current === section.id ? 'page' : undefined}>{section.title}</a>)}
    </nav>
  </header>;
}

export function SiteFooter() {
  return <footer className="site-footer wrap"><span>© 2026 physics31415926</span><span>时间向前，问题仍在。</span></footer>;
}

// items: [{ label, href? }]，最后一项是当前页，不带链接。
export function Breadcrumb({ items }) {
  return <nav className="breadcrumb" aria-label="当前位置">
    <a href="/">首页</a>
    {items.map((item, i) => <React.Fragment key={i}><span aria-hidden="true">/</span>{item.href ? <a href={item.href}>{item.label}</a> : <span aria-current="page">{item.label}</span>}</React.Fragment>)}
  </nav>;
}

export function Page({ current, children, className = '' }) {
  return <><SiteHeader current={current} /><main className={`wrap ${className}`}>{children}</main><SiteFooter /></>;
}
