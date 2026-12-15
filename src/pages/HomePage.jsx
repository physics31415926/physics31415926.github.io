import React from 'react';
import { sections } from '../site.config.js';

// 鼠标在方块上移动时，把位置写进 CSS 变量，样式里用它画跟随光斑和轻微倾斜。
function trackPointer(event) {
  const tile = event.currentTarget;
  const rect = tile.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width;
  const y = (event.clientY - rect.top) / rect.height;
  tile.style.setProperty('--x', `${100 * x}%`);
  tile.style.setProperty('--y', `${100 * y}%`);
  tile.style.setProperty('--rx', `${6 * (0.5 - y)}deg`);
  tile.style.setProperty('--ry', `${6 * (x - 0.5)}deg`);
}

function resetPointer(event) {
  const tile = event.currentTarget;
  tile.style.setProperty('--rx', '0deg');
  tile.style.setProperty('--ry', '0deg');
}

// 首页只有栏目方块，不带导航栏和页脚。每个栏目一个方块，点击进入。
export function HomePage() {
  return <main className="home-tiles landing-page">
    <h1 className="visually-hidden">Physics π</h1>
    <nav className="tiles" aria-label="栏目">
      {sections.map((section, i) => <a className="tile" data-section={section.id} href={section.href} key={section.id} style={{ '--i': i }} onPointerMove={trackPointer} onPointerLeave={resetPointer}>
        {section.image && <img className="tile-art" src={section.image} alt="" draggable={false} />}
        <span className="tile-title">{section.title}</span>
        <span className="tile-english">{section.english} <b aria-hidden="true">→</b></span>
      </a>)}
    </nav>
  </main>;
}
