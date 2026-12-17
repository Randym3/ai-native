import { chatGPTSignInPath, chatGPTSignOutPath } from '@/app/chatgpt-auth';
import { portfolioEditorAccess } from '@/lib/portfolio-access';
import { readPortfolio } from '@/lib/portfolio-store';
import { PortfolioEditor } from './portfolio-editor';
import './editor.css';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Portfolio editor', robots: { index: false, follow: false } };

export default async function EditorPage() {
  const access = await portfolioEditorAccess();
  if (access !== 'owner') return <main className="wrap portfolio-editor">
    <h1>Portfolio editor</h1>
    <p>{access === 'anonymous' ? 'Sign in with the ChatGPT account that owns this portfolio.' : 'This account cannot edit the portfolio.'}</p>
    {access === 'anonymous'
      ? <a className="button primary" href={chatGPTSignInPath('/editor')} target="_top">Sign in with ChatGPT</a>
      : <a className="text-link" href={chatGPTSignOutPath('/editor')} target="_top">Sign out to switch accounts</a>}
  </main>;
  try {
    const snapshot = await readPortfolio(true);
    return <main className="wrap portfolio-editor"><PortfolioEditor initial={snapshot}/></main>;
  } catch {
    return <main className="wrap portfolio-editor"><h1>Portfolio editor</h1><p>Storage is temporarily unavailable. Try refreshing in a minute.</p></main>;
  }
}
