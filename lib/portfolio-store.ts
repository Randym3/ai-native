import { env } from 'cloudflare:workers';
import { initialPortfolio, portfolioSchema, type Portfolio, type PortfolioSnapshot } from '@/content/portfolio';

const key = 'main';
function database() {
  if (!env.DB) throw new Error('Portfolio storage is unavailable');
  return env.DB;
}

export async function readPortfolio(strict = false): Promise<PortfolioSnapshot> {
  try {
    const row = await database().prepare('SELECT revision, payload FROM portfolio_content WHERE key = ?')
      .bind(key).first<{ revision: number; payload: string }>();
    return row ? { revision: row.revision, content: portfolioSchema.parse(JSON.parse(row.payload)) }
      : { revision: 0, content: initialPortfolio };
  } catch (error) {
    if (strict) throw error;
    console.error('Portfolio storage read failed', error);
    return { revision: 0, content: initialPortfolio };
  }
}

export async function savePortfolio(content: Portfolio, revision: number) {
  const payload = JSON.stringify(content);
  const statement = revision === 0
    ? database().prepare('INSERT INTO portfolio_content (key, revision, payload) VALUES (?, 1, ?) ON CONFLICT (key) DO NOTHING').bind(key, payload)
    : database().prepare('UPDATE portfolio_content SET revision = revision + 1, payload = ? WHERE key = ? AND revision = ?').bind(payload, key, revision);
  const result = await statement.run();
  return result.meta.changes === 1;
}
