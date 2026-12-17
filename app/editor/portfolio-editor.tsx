'use client';

import { useState, type FormEvent } from 'react';
import type { Portfolio, PortfolioSnapshot } from '@/content/portfolio';

type Section = keyof Portfolio;
const projectFields = [['title', 'Project title'], ['category', 'Category'], ['description', 'Description'], ['href', 'Link URL'], ['linkLabel', 'Link text']] as const;
const jobFields = [['company', 'Company'], ['role', 'Role'], ['dates', 'Dates'], ['description', 'Description'], ['href', 'Link URL'], ['linkLabel', 'Link text']] as const;

export function PortfolioEditor({ initial }: { initial: PortfolioSnapshot }) {
  const [content, setContent] = useState(initial.content);
  const [revision, setRevision] = useState(initial.revision);
  const [status, setStatus] = useState('');
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  function change(section: Section, index: number, key: string, value: string | boolean) {
    setContent(current => ({ ...current, [section]: current[section].map((row, i) => i === index ? { ...row, [key]: value } : row) }));
    setDirty(true);
  }
  function add(section: Section) {
    setContent(current => section === 'projects'
      ? { ...current, projects: [...current.projects, { title: '', category: '', description: '', href: '', linkLabel: '' }] }
      : { ...current, experience: [...current.experience, { company: '', role: '', dates: '', description: '', href: '', linkLabel: '', showOnHome: true }] });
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
                    ? <textarea rows={3} value={String(values[key])} onChange={e => change(section, index, key, e.target.value)} required maxLength={1000}/>
                    : <input value={String(values[key])} onChange={e => change(section, index, key, e.target.value)}
                        required={key !== 'category' && key !== 'href' && key !== 'linkLabel'} maxLength={key === 'href' ? 800 : 120}
                        placeholder={key === 'href' ? 'https://… or /projects/…' : undefined}/>}
                </label>)}
              </div>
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
