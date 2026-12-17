'use client';

import { useState, type FormEvent } from 'react';
import type { Portfolio, PortfolioSnapshot } from '@/content/portfolio';

type Section = keyof Portfolio;
const projectFields = [['title', 'Project title'], ['category', 'Category'], ['description', 'Description'], ['href', 'Link URL'], ['linkLabel', 'Link text']] as const;
const jobFields = [['company', 'Company'], ['role', 'Role (shown if no timeline)'], ['dates', 'Company dates'], ['description', 'Summary (optional)'], ['href', 'Link URL'], ['linkLabel', 'Link text']] as const;

export function PortfolioEditor({ initial }: { initial: PortfolioSnapshot }) {
  const [content, setContent] = useState(initial.content);
  const [revision, setRevision] = useState(initial.revision);
  const [status, setStatus] = useState('');
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  function change(section: Section, index: number, key: string, value: string | boolean | string[]) {
    setContent(current => ({ ...current, [section]: current[section].map((row, i) => i === index ? { ...row, [key]: value } : row) }));
    setDirty(true);
  }
  function add(section: Section) {
    setContent(current => section === 'projects'
      ? { ...current, projects: [...current.projects, { title: '', category: '', description: '', href: '', linkLabel: '' }] }
      : { ...current, experience: [...current.experience, { company: '', role: '', dates: '', description: '', href: '', linkLabel: '', showOnHome: true, bullets: [], roles: [] }] });
    setDirty(true);
  }
  function rearrange(section: Section, index: number, step: -1 | 0 | 1) {
    setContent(current => {
      const items = [...current[section]];
      if (step === 0) items.splice(index, 1);
      else [items[index], items[index + step]] = [items[index + step], items[index]];
      return { ...current, [section]: items };
    });
    setDirty(true);
  }
  function changeRoles(jobIndex: number, update: (roles: Portfolio['experience'][number]['roles']) => Portfolio['experience'][number]['roles']) {
    setContent(current => ({
      ...current,
      experience: current.experience.map((job, i) => i === jobIndex ? { ...job, roles: update(job.roles) } : job),
    }));
    setDirty(true);
  }
  function bulletLines(value: string) {
    return value.split(/\r?\n/);
  }
  async function save(event: FormEvent) {
    event.preventDefault();
    if (!dirty || saving) return;
    setSaving(true);
    setStatus('Saving…');
    try {
      const response = await fetch('/api/portfolio-editor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ revision, content }),
      });
      const result: unknown = await response.json();
      const data = result && typeof result === 'object' ? result as { message?: unknown; revision?: unknown } : {};
      if (!response.ok) {
        setStatus(typeof data.message === 'string' ? data.message : 'Couldn’t save. Try again.');
        return;
      }
      if (typeof data.revision !== 'number') throw new Error('Unexpected save response');
      setRevision(data.revision);
      setDirty(false);
      setStatus('Saved. The public portfolio is up to date.');
    } catch {
      setStatus('Couldn’t reach the site. Your edits are still here; try again.');
    } finally { setSaving(false); }
  }

  return <>
    <h1>Portfolio editor</h1>
    <p>Update project cards and work experience. Saving updates the public portfolio immediately. Linked case studies are separate pages.</p>
    <form onSubmit={save}>
      <fieldset className="editor-body" disabled={saving}>
        {(['projects', 'experience'] as const).map(section => <section key={section}>
          <div className="editor-section-heading">
            <h2>{section === 'projects' ? 'Projects' : 'Experience'}</h2>
            <button type="button" className="button" disabled={content[section].length >= 25} onClick={() => add(section)}>Add {section === 'projects' ? 'project' : 'role'}</button>
          </div>
          {content[section].map((row, index) => {
            const values = row as unknown as Record<string, string | boolean>;
            return <fieldset className="editor-card" key={index}>
              <legend>{String(('title' in row ? row.title : row.company) || 'New entry')}</legend>
              <div className="editor-fields">
                {(section === 'projects' ? projectFields : jobFields).map(([key, label]) => <label key={key}>
                  {label}
                  {key === 'description'
                    ? <textarea rows={3} value={String(values[key])} onChange={e => change(section, index, key, e.target.value)} required={section === 'projects'} maxLength={1000}/>
                    : <input value={String(values[key])} onChange={e => change(section, index, key, e.target.value)}
                        required={key !== 'category' && key !== 'href' && key !== 'linkLabel' && key !== 'role'} maxLength={key === 'href' ? 800 : 120}
                        placeholder={key === 'href' ? 'https://… or /projects/…' : undefined}/>}
                </label>)}
              </div>
              {'showOnHome' in row && <div className="editor-fields editor-timeline">
                <label>Company duties (one bullet per line)
                  <textarea rows={3} maxLength={3900} value={row.bullets.join('\n')} onChange={e => change(section, index, 'bullets', bulletLines(e.target.value))}/>
                </label>
                <div className="editor-section-heading"><h3>Role timeline</h3>
                  <button type="button" className="button" disabled={row.roles.length >= 8} onClick={() => changeRoles(index, roles => [...roles, { role: '', dates: '', bullets: [] }])}>Add timeline role</button>
                </div>
                {row.roles.map((role, roleIndex) => <fieldset className="editor-card" key={roleIndex}>
                  <legend>{role.role || 'New timeline role'}</legend>
                  <div className="editor-fields">
                    <label>Role title<input required maxLength={120} value={role.role} onChange={e => changeRoles(index, roles => roles.map((r, i) => i === roleIndex ? { ...r, role: e.target.value } : r))}/></label>
                    <label>Role dates (optional)<input maxLength={120} value={role.dates} onChange={e => changeRoles(index, roles => roles.map((r, i) => i === roleIndex ? { ...r, dates: e.target.value } : r))}/></label>
                    <label>Role duties (one bullet per line)<textarea rows={3} maxLength={3900} value={role.bullets.join('\n')} onChange={e => changeRoles(index, roles => roles.map((r, i) => i === roleIndex ? { ...r, bullets: bulletLines(e.target.value) } : r))}/></label>
                  </div>
                  <div className="editor-actions">
                    <button type="button" disabled={roleIndex === 0} onClick={() => changeRoles(index, roles => { const next = [...roles]; [next[roleIndex], next[roleIndex - 1]] = [next[roleIndex - 1], next[roleIndex]]; return next; })}>Move role up</button>
                    <button type="button" disabled={roleIndex === row.roles.length - 1} onClick={() => changeRoles(index, roles => { const next = [...roles]; [next[roleIndex], next[roleIndex + 1]] = [next[roleIndex + 1], next[roleIndex]]; return next; })}>Move role down</button>
                    <button type="button" onClick={() => changeRoles(index, roles => roles.filter((_, i) => i !== roleIndex))}>Remove timeline role</button>
                  </div>
                </fieldset>)}
              </div>}
              {'showOnHome' in row && <label className="editor-check"><input type="checkbox" checked={row.showOnHome} onChange={e => change(section, index, 'showOnHome', e.target.checked)}/> Show on homepage</label>}
              <div className="editor-actions">
                <button type="button" disabled={index === 0} onClick={() => rearrange(section, index, -1)}>Move up</button>
                <button type="button" disabled={index === content[section].length - 1} onClick={() => rearrange(section, index, 1)}>Move down</button>
                <button type="button" onClick={() => rearrange(section, index, 0)}>Remove</button>
              </div>
            </fieldset>;
          })}
        </section>)}
      </fieldset>
      <div className="editor-save">
        <button type="submit" className="button primary" disabled={!dirty || saving}>Save changes</button>
        <a className="text-link" href="/">View public portfolio</a>
        <span role="status">{status || (dirty ? 'Unsaved changes' : '')}</span>
      </div>
    </form>
  </>;
}
