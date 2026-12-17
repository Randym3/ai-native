import { ArrowUpRight } from 'lucide-react';
import type { Portfolio } from '@/content/portfolio';

export function ExperienceList({ experience }: { experience: Portfolio['experience'] }) {
  return experience.map((job, index) => <article className="experience-row" key={index}>
    <small>{job.dates}</small>
    <div>
      <h3>{job.company}</h3>
      <span className="status-label">{job.role}</span>
      <p>{job.description}</p>
      {job.href && <a className="text-link" href={job.href}>{job.linkLabel || 'Read case study'} <ArrowUpRight size={16}/></a>}
    </div>
  </article>);
}
