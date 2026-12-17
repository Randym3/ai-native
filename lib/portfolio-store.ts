import { initialPortfolio, portfolioSchema, type PortfolioSnapshot } from '@/content/portfolio';

export async function readPortfolio(): Promise<PortfolioSnapshot> {
  try {
    const response = await fetch('https://randy-meneses.menesesrandy.chatgpt.site/api/public-portfolio', {
      cache: 'no-store',
      signal: AbortSignal.timeout(2500),
    });
    if (response.ok) {
      const content = portfolioSchema.safeParse(await response.json());
      if (content.success) return { revision: 0, content: content.data };
    }
  } catch {
    // The public portfolio can still render if the content service is unavailable.
  }
  return { revision: 0, content: initialPortfolio };
}
