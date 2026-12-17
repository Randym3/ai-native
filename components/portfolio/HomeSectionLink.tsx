'use client';

import { useEffect, useState, type MouseEvent, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';

type Section = 'top' | 'work' | 'experience';

function jumpTo(section: Section) {
  const target = document.getElementById(section);
  if (!target) return false;
  const url = new URL(window.location.href);
  url.hash = section;
  if (url.href !== window.location.href) window.history.pushState(window.history.state, '', url);
  target.scrollIntoView({ block: 'start' });
  return true;
}

export function HomeSectionLink({ section, children, className, label }: {
  section: Section; children: ReactNode; className?: string; label?: string;
}) {
  const path = usePathname();
  const router = useRouter();
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!pending || path !== '/') return;
    let timer: ReturnType<typeof setTimeout>;
    const observer = new MutationObserver(complete);
    function complete() {
      if (!jumpTo(section)) return;
      observer.disconnect();
      clearTimeout(timer);
      setPending(false);
    }
    observer.observe(document.body, { childList: true, subtree: true });
    timer = setTimeout(() => { observer.disconnect(); setPending(false); }, 4000);
    complete();
    return () => { observer.disconnect(); clearTimeout(timer); };
  }, [pending, path, section]);

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    event.currentTarget.closest('details')?.removeAttribute('open');
    if (path === '/' && jumpTo(section)) return;
    setPending(true);
    router.push('/', { scroll: false });
  }
  return <a href={'/#' + section} className={className} aria-label={label} onClick={handleClick}>{children}</a>;
}
