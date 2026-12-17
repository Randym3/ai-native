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

export const portfolioSchema = z.object({
  projects: z.array(z.object({ title, category: label, description, href, linkLabel: label })).max(25),
  experience: z.array(z.object({
    company: title, role: title, dates: title, description, href, linkLabel: label, showOnHome: z.boolean(),
  })).max(25),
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
    { company: 'Center for Family Health & Education', role: 'Senior Software Engineer', dates: 'May 2024 – Present', description: 'Build internal healthcare tools and modernize legacy workflows. I’ve built billing checks that reconcile Office Ally and Lytec records and flag issues for billers to review.', href: '/projects/healthcare-platform', linkLabel: 'Healthcare systems case study', showOnHome: true },
    { company: 'Labroots', role: 'Software Developer → Senior Software Developer', dates: '2020 – 2024', description: 'Built web features and partner integrations, improved the publishing CMS, and automated AWS deployments.', href: '/projects/event-driven-integrations', linkLabel: 'Integrations case study', showOnHome: true },
    { company: 'Pixel Motion', role: 'Laravel WordPress Developer', dates: 'Oct 2019 – Feb 2020', description: 'APIs, dynamic features, and custom plugins with PHP, WordPress, and Laravel. Background task automation with Laravel Queues.', href: '', linkLabel: '', showOnHome: false },
  ],
};
