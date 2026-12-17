import { ArrowUpRight } from 'lucide-react';
import type { Portfolio } from '@/content/portfolio';

export function ProjectList({ projects }: { projects: Portfolio['projects'] }) {
  return <div className="project-grid">
    {projects.map((project, index) => <article className="project-card" key={index}>
      <div className="card-top"><span className="eyebrow">{String(index + 1).padStart(2, '0')}{project.category ? ' / ' + project.category : ''}</span></div>
      <h3>{project.title}</h3>
      <p>{project.description}</p>
      {project.href && <a className="text-link" href={project.href}>{project.linkLabel || 'View project'} <ArrowUpRight size={16}/></a>}
    </article>)}
  </div>;
}
