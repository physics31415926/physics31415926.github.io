import React from 'react';
import { Page } from '../components/Layout.jsx';
import { sections } from '../site.config.js';

// 鼠标在方块上移动时，把位置写进 CSS 变量，样式里用它画跟随光斑和轻微倾斜。
function trackPointer(event) {
  const tile = event.currentTarget;
  const rect = tile.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width;
  const y = (event.clientY - rect.top) / rect.height;
  tile.style.setProperty('--x', `%`);
  tile.style.setProperty('--y', `%`);
  tile.style.setProperty('--rx', `deg`);
  tile.style.setProperty('--ry', `deg`);
}

function resetPointer(event) {
  const tile = event.currentTarget;
  tile.style.setProperty('--rx', '0deg');
  tile.style.setProperty('--ry', '0deg');
}

// 首页只有栏目方块，每个栏目一个，点击进入。
export function HomePage() {
  return <Page current="home" className="home">
    <h1 className="visually-hidden">Physics π</h1>
    <nav className="tiles" aria-label="栏目">
      {sections.map((section, i) => <a className="tile" href={section.href} key={section.id} style={{ '--i': i }} onPointerMove={trackPointer} onPointerLeave={resetPointer}>
        <span className="tile-symbol" aria-hidden="true">{section.symbol}</span>
        <span className="tile-title">{section.title}</span>
        <span className="tile-english">{section.english} <b aria-hidden="true">→</b></span>
      </a>)}
    </nav>
  </Page>;
}