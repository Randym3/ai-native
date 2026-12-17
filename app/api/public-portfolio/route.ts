import { readPortfolio } from '@/lib/portfolio-store';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const { content } = await readPortfolio(true);
    return Response.json(content, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return Response.json({ message: 'Portfolio content unavailable.' }, {
      status: 503, headers: { 'Cache-Control': 'no-store' },
    });
  }
}
