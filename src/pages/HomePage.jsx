import React from 'react';
import { Page } from '../components/Layout.jsx';
import { ProjectList } from '../sections/projects/ProjectList.jsx';

// 首页只按板块排列，不放介绍文字。新增栏目时在这里加一个 HomeSection。
function HomeSection({ id, title, eyebrow, more, children }) {
  return <section id={id} className="section home-section">
    <div className="section-heading"><h2>{title}</h2>{more ? <a className="text-link" href={more.href}>{more.label}</a> : <span className="eyebrow">{eyebrow}</span>}</div>
    {children}
  </section>;
}

export function HomePage() {
  return <Page current="home" className="home">
    <h1 className="visually-hidden">Physics π</h1>
    <HomeSection id="novels" title="小说">
      <div className="project-grid"><a className="project" href="/novels/"><span className="project-name">进入小说 →</span></a></div>
    </HomeSection>
    <HomeSection id="projects" title="项目" more={{ href: 'https://github.com/physics31415926', label: 'GitHub ↗' }}>
      <ProjectList />
    </HomeSection>
  </Page>;
}
