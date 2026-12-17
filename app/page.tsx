import { HomeSectionLink } from '@/components/portfolio/HomeSectionLink';
import { ResumeButton } from '@/components/portfolio/ResumeViewer';
import { ProjectList } from '@/components/portfolio/ProjectList';
import { ExperienceList } from '@/components/portfolio/ExperienceList';
import { readPortfolio } from '@/lib/portfolio-store';
import './supplied-hero.css';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const { content } = await readPortfolio();
  return <main id="top">
    <section className="supplied-hero"><div className="supplied-copy"><h1>Vibe coders call me<br/><span>to fix their slop</span></h1><p>I build agentic systems end to end, from figuring out what’s worth building to shipping it and testing what happens when the AI gets it wrong.</p><div><HomeSectionLink section="work">View Projects →</HomeSectionLink><ResumeButton>Résumé</ResumeButton></div></div><iframe title="Interactive rotating particle Christmas tree" src="/particle-tree.html" /></section>
    <section className="section wrap" id="work">
      <div className="section-heading"><h2>Projects</h2></div>
      <ProjectList projects={content.projects}/>
    </section>
    <section className="section wrap" id="experience">
      <div className="section-heading"><h2>Experience</h2></div>
      <div className="prose-wrap">
        <ExperienceList experience={content.experience.filter(job => job.showOnHome)}/>
      </div>
    </section>
  </main>;
}
