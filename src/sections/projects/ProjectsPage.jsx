import React from 'react';
import { TileDirectory } from '../../components/TileDirectory.jsx';
import { ProjectList } from './ProjectList.jsx';

export function ProjectsPage() {
  return <TileDirectory title="项目" section="projects">
    <section className="directory-panel projects-panel">
      <span className="eyebrow">Projects</span>
      <h2>项目</h2>
      <ProjectList />
      <a className="text-link" href="https://github.com/physics31415926" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
    </section>
  </TileDirectory>;
}
