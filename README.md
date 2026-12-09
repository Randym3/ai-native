# Randy Meneses portfolio

An engineering portfolio featuring After Sunday and anonymized professional case studies.

## Content

- `content/projects.ts`: case-study content and metadata.
- `content/lab.ts`: planned experiments and article ideas. These are explicitly labeled as planned.
- `components/portfolio/`: shared navigation, footer, and architecture views.
- `app/`: Next.js App Router pages, rendered with Vinext for Sites hosting.
- `public/resume/randy-meneses.pdf`: supplied résumé.

## Content evidence

Professional dates, technologies, and metrics come from the supplied résumé. After Sunday content was checked against repository commit `4fcd39e7843c5ed6efd178128e7800d949c3f490` on September 18, 2026. Case studies must distinguish implemented behavior from planned work. Professional diagrams are conceptual and do not disclose internal topology.

## Development

Use the package manager declared in `package.json` and `pnpm-lock.yaml`. `pnpm dev` runs the development server outside the managed Sites preview environment. `pnpm build` generates the application build. `pnpm exec tsc --noEmit` checks TypeScript.

The Site starts owner-private. `public/robots.txt` excludes indexing until public publication is requested. No analytics, tracking scripts, or contact-form backend are configured.
