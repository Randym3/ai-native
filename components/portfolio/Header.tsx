'use client';

import Link from 'next/link';
import { HomeSectionLink } from '@/components/portfolio/HomeSectionLink';
import { ResumeButton } from '@/components/portfolio/ResumeViewer';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Sun, Moon, Menu, ArrowUpRight } from 'lucide-react';

const links = [['/projects', 'Projects'], ['/#experience', 'Experience'], ['/writing', 'Writing'], ['/about', 'About']];

export function Header() {
  const path = usePathname();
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
    return links.map(([href, label]) => {
      const closeMenu = (event: React.MouseEvent<HTMLAnchorElement>) =>
        event.currentTarget.closest('details')?.removeAttribute('open');
      const current = path === href || path.startsWith(href + '/') ? 'page' : undefined;
      return href === '/#experience'
        ? <HomeSectionLink key={href} section="experience">{label}</HomeSectionLink>
        : <Link key={href} href={href} prefetch aria-current={current} onClick={closeMenu}>{label}</Link>;
    });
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
