import { ProjectList } from '@/components/portfolio/ProjectList';

import { readPortfolio } from '@/lib/portfolio-store';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Projects', description: 'Personal projects by Randy Meneses.' };

export default async function Projects() {
  const { content } = await readPortfolio();
  return <main className="wrap">
    <section className="page-hero">
      <h1>Projects</h1>
      <p>Tools I’m building outside work.</p>
    </section>
    <section className="section"><ProjectList projects={content.projects}/></section>
  </main>;
}
