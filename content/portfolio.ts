import { z } from 'zod';

const title = z.string().trim().min(1).max(120);
const description = z.string().trim().min(1).max(1000);
const label = z.string().trim().max(120);
const href = z.string().trim().max(800).refine(value => {
  if (!value) return true;
  if (/[\\\u0000-\u0020\u007f]/.test(value)) return false;
  if (value.startsWith('/')) return !value.startsWith('//');
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch { return false; }
}, 'Use an https:// link or a path starting with one slash.');

const bullets = z.array(z.string().trim().max(320)).max(12).default([]).transform(items => items.filter(Boolean));
const jobRole = z.object({ role: title, dates: label, bullets });
const labrootsRoles = [
  { role: 'Senior Software Developer', dates: '', bullets: [] },
  { role: 'Software Developer', dates: '', bullets: [] },
];

export const portfolioSchema = z.object({
  projects: z.array(z.object({ title, category: label, description, href, linkLabel: label })).max(25),
  experience: z.array(z.object({
    company: title, role: label, dates: title, description: z.string().trim().max(1000),
    href, linkLabel: label, showOnHome: z.boolean(), bullets, roles: z.array(jobRole).max(8).optional(),
  }).transform(job => ({
    ...job,
    roles: job.roles ?? (job.company.toLowerCase() === 'labroots' && job.role.includes('→') ? labrootsRoles : []),
  })).refine(job => !!job.role || job.roles.length > 0, 'Enter a role title or add a timeline role.')).max(25),
});
export type Portfolio = z.infer<typeof portfolioSchema>;
export type PortfolioSnapshot = { revision: number; content: Portfolio };
export const editSchema = z.object({ revision: z.number().int().min(0).max(2147483646), content: portfolioSchema });

export const initialPortfolio: Portfolio = {
  projects: [
    { title: 'ClaimWatch', category: 'Open-source project', description: 'Turns changes to Medicare billing rules into draft engineering tickets, with links to the source material and a human review step before publishing.', href: 'https://github.com/Randym3/claimwatch', linkLabel: 'View source' },
    { title: 'After Sunday', category: 'Personal project · In development', description: 'Helps church staff turn sermon transcripts into follow-up drafts they can review and edit before sending.', href: '/projects/after-sunday', linkLabel: 'Read case study' },
  ],
  experience: [
    { company: 'Center for Family Health & Education', role: 'Senior Software Engineer', dates: 'May 2024 – Present', description: '', bullets: ['Build internal healthcare tools and modernize legacy workflows.', 'Built billing checks that reconcile Office Ally and Lytec records and flag issues for billers to review.'], roles: [], href: '/projects/healthcare-platform', linkLabel: 'Healthcare systems case study', showOnHome: true },
    { company: 'Labroots', role: 'Software Developer', dates: '2020 – 2024', description: '', bullets: ['Built web features and partner integrations.', 'Improved the publishing CMS and automated AWS deployments.'], roles: labrootsRoles, href: '/projects/event-driven-integrations', linkLabel: 'Integrations case study', showOnHome: true },
    { company: 'Pixel Motion', role: 'Laravel WordPress Developer', dates: 'Oct 2019 – Feb 2020', description: '', bullets: ['Built APIs, dynamic features, and custom plugins with PHP, WordPress, and Laravel.', 'Automated background tasks with Laravel Queues.'], roles: [], href: '', linkLabel: '', showOnHome: false },
  ],
};
