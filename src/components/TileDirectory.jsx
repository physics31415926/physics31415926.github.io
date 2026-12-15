import React from 'react';

export function TileDirectory({ title, children, action }) {
  return <main className="home-tiles directory">
    <div className="directory-grid">
      <h1 className="visually-hidden">{title}</h1>
      <div className="directory-content">{children}</div>
      <nav className="directory-actions" aria-label="栏目操作">
        {action && <a className="tile return-tile" href={action.href}>{action.title}</a>}
        <a className="tile return-tile" href="/"><span aria-hidden="true">←</span><span>返回首页</span></a>
      </nav>
    </div>
  </main>;
}
