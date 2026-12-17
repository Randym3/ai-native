'use client';

import { HomeSectionLink } from '@/components/portfolio/HomeSectionLink';
import { ResumeButton } from '@/components/portfolio/ResumeViewer';
import { useEffect, useState } from 'react';
import { Sun, Moon, Menu, ArrowUpRight } from 'lucide-react';

const links = [['experience', 'Experience'], ['work', 'Projects'], ['about', 'About']] as const;

export function Header() {
  const [light, setLight] = useState(false);
  useEffect(() => {
    const next = localStorage.getItem('randy-theme') === 'light';
    setLight(next);
    document.documentElement.dataset.theme = next ? 'light' : 'dark';
  }, []);

  function toggleTheme() {
    const next = !light;
    setLight(next);
    document.documentElement.dataset.theme = next ? 'light' : 'dark';
    localStorage.setItem('randy-theme', next ? 'light' : 'dark');
  }

  function navigation() {
    return links.map(([section, label]) => <HomeSectionLink key={section} section={section}>{label}</HomeSectionLink>);
  }

  return <header className="site-header"><div className="wrap nav-wrap">
    <HomeSectionLink section="top" className="wordmark" label="Randy Meneses home"><span className="monogram">rm<span>.</span></span><span className="wordmark-name">Randy Meneses</span></HomeSectionLink>
    <nav className="desktop-nav" aria-label="Main navigation">{navigation()}</nav>
    <div className="nav-actions">
      <ResumeButton className="resume-nav">Résumé <ArrowUpRight size={15}/></ResumeButton>
      <button className="icon-button" onClick={toggleTheme} aria-label={light ? 'Use dark theme' : 'Use light theme'}>{light ? <Moon size={18}/> : <Sun size={18}/>}</button>
      <details className="mobile-menu">
        <summary className="icon-button" aria-label="Navigation menu"><Menu size={21} aria-hidden="true"/></summary>
        <nav className="mobile-nav" aria-label="Mobile navigation">{navigation()}</nav>
      </details>
    </div>
  </div></header>;
}
