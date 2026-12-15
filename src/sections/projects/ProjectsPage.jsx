import React from 'react';
import { Page, Breadcrumb } from '../../components/Layout.jsx';
import { ProjectList } from './ProjectList.jsx';

export function ProjectsPage() {
  return <Page current="projects" className="home">
    <Breadcrumb items={[{ label: '项目' }]} />
    <section className="section home-section">
      <div className="section-heading"><h1 className="section-title">项目</h1><a className="text-link" href="https://github.com/physics31415926" target="_blank" rel="noopener noreferrer">GitHub ↗</a></div>
      <ProjectList />
    </section>
  </Page>;
}