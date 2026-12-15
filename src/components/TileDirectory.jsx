import React from 'react';

export function TileDirectory({ title, children }) {
  return <main className="home-tiles directory">
    <div className="directory-grid">
      <h1 className="visually-hidden">{title}</h1>
      {children}
      <a className="tile return-tile" href="/"><span aria-hidden="true">←</span><span>返回首页</span></a>
    </div>
  </main>;
}
