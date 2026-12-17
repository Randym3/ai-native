import { initialPortfolio, portfolioSchema, type PortfolioSnapshot } from '@/content/portfolio';

export async function readPortfolio(): Promise<PortfolioSnapshot> {
  return { revision: 0, content: portfolioSchema.parse(initialPortfolio) };
}
