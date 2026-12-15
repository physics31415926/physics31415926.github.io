import React from 'react';
import { projects } from '../../site.config.js';

export function ProjectList() {
  if (!projects.length) return <p className="empty-note">暂无内容</p>;
  return <div className="project-grid">{projects.map(project => <a className="project" href={project.url} key={project.name} target="_blank" rel="noopener noreferrer">
    <span className="project-name">{project.name} ↗</span>
    {project.description && <span className="project-description">{project.description}</span>}
    {project.language && <span className="eyebrow">{project.language}</span>}
  </a>)}</div>;
}
