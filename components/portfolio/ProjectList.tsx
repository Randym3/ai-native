import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { Portfolio } from '@/content/portfolio';

export function ProjectList({ projects }: { projects: Portfolio['projects'] }) {
  return <div className="project-grid">{projects.map((project, index) => {
    const external = project.href.startsWith('https://');
    const body = <>
      <div className="card-top"><span className="eyebrow">{String(index + 1).padStart(2, '0')}{project.category ? ' / ' + project.category : ''}</span></div>
      <h3>{project.title}</h3>
      <p>{project.description}</p>
      {project.href && <span className="text-link">{project.linkLabel || 'View project'} <ArrowUpRight size={16} aria-hidden="true"/></span>}
    </>;
    if (!project.href) return <article className="project-card" key={index}>{body}</article>;
    return external
      ? <a className="project-card project-card-link" href={project.href} key={index} target="_blank" rel="noopener noreferrer">{body}</a>
      : <Link className="project-card project-card-link" href={project.href} key={index} prefetch>{body}</Link>;
  })}</div>;
}
