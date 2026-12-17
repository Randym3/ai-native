import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { Portfolio } from '@/content/portfolio';

function Duties({ bullets }: { bullets: string[] }) {
  return bullets.length > 0
    ? <ul className="experience-duties">{bullets.map((bullet, i) => <li key={i}>{bullet}</li>)}</ul>
    : null;
}

export function ExperienceList({ experience }: { experience: Portfolio['experience'] }) {
  return experience.map((job, index) => <article className="experience-row" key={index}>
    <small>{job.dates}</small>
    <div>
      <h3>{job.company}</h3>
      {job.roles.length > 0 ? <ol className="experience-timeline" aria-label={job.company + ' roles'}>
        {job.roles.map((role, i) => <li key={i}>
          <h4>{role.role}</h4>
          {role.dates && <small className="muted">{role.dates}</small>}
          <Duties bullets={role.bullets}/>
        </li>)}
      </ol> : <span className="status-label">{job.role}</span>}
      {job.description && <p>{job.description}</p>}
      <Duties bullets={job.bullets}/>
      {job.href && (job.href.startsWith('/')
        ? <Link className="text-link" href={job.href} prefetch>{job.linkLabel || 'Read case study'} <ArrowUpRight size={16}/></Link>
        : <a className="text-link" href={job.href} target="_blank" rel="noopener noreferrer">{job.linkLabel || 'Read case study'} <ArrowUpRight size={16}/></a>)}
    </div>
  </article>);
}
