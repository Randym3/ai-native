import Link from 'next/link';
export default function NotFound(){return <main className="wrap"><section className="page-hero"><span className="eyebrow">404</span><h1>Page not found.</h1><p>That page is not part of this portfolio.</p><div className="page-actions"><Link href="/" className="button primary">Return home</Link></div></section></main>}
