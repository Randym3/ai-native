import { editSchema } from '@/content/portfolio';
import { portfolioEditorAccess, portfolioOrigin } from '@/lib/portfolio-access';
import { savePortfolio } from '@/lib/portfolio-store';

export const dynamic = 'force-dynamic';
function reply(status: number, body: object) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'private, no-store' } });
}

export async function POST(request: Request) {
  const access = await portfolioEditorAccess();
  if (access !== 'owner') return reply(access === 'anonymous' ? 401 : 403, { message: 'Sign in with the portfolio owner account.' });
  if (request.headers.get('origin') !== portfolioOrigin) return reply(403, { message: 'Open the editor from the portfolio to save.' });
  if (!/^application\/json(?:;|$)/i.test(request.headers.get('content-type') ?? '')) return reply(415, { message: 'Expected JSON.' });

  let payload: unknown;
  try {
    const raw = await request.text();
    if (new TextEncoder().encode(raw).length > 250000) return reply(413, { message: 'This edit is too large to save.' });
    payload = JSON.parse(raw);
  } catch {
    return reply(400, { message: 'Could not read this edit.' });
  }
  const parsed = editSchema.safeParse(payload);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return reply(400, { message: `${issue.path.slice(1).join(' → ')}: ${issue.message}` });
  }
  try {
    if (!await savePortfolio(parsed.data.content, parsed.data.revision)) {
      return reply(409, { message: 'A newer edit was saved in another tab. Copy any changes you want to keep, then reload.' });
    }
    return reply(200, { revision: parsed.data.revision + 1 });
  } catch (error) {
    console.error('Portfolio update failed', error);
    return reply(503, { message: 'Couldn’t save right now. Your changes are still here; please try again.' });
  }
}
