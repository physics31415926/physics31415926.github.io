import React from 'react';
import { novels } from '../../site.config.js';
import { Page, Breadcrumb } from '../../components/Layout.jsx';

// 小说栏目首页：列出所有作品，每部作品链接到自己的页面。
export function NovelList() {
  if (!novels.length) return <p className="empty-note">暂无内容</p>;
  return <div className="project-grid">{novels.map(novel => <a className="project" href={novel.href} key={novel.id}>
    <span className="project-name">{novel.title} →</span>
    {novel.description && <span className="project-description">{novel.description}</span>}
  </a>)}</div>;
}

export function NovelsPage() {
  return <Page current="novels" className="home">
    <Breadcrumb items={[{ label: '小说' }]} />
    <section className="section home-section">
      <div className="section-heading"><h1 className="section-title">小说</h1></div>
      <NovelList />
    </section>
  </Page>;
}