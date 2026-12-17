import type { Metadata } from 'next';
import './globals.css';
import { Header } from '@/components/portfolio/Header';
import { Footer } from '@/components/portfolio/Footer';
import { ResumeProvider } from '@/components/portfolio/ResumeViewer';
export const metadata:Metadata={metadataBase:new URL('https://' + (process.env.VERCEL_PROJECT_PRODUCTION_URL || 'randy-meneses-portfolio.vercel.app')),title:{default:'Randy Meneses · Senior Software Engineer',template:'%s · Randy Meneses'},description:'Senior software engineer building backend systems, cloud infrastructure, and practical AI products. Node.js, Python, React, Azure, and AWS.',openGraph:{title:'Randy Meneses · Senior Software Engineer',description:'Reliable systems. Practical AI. Explore production engineering work and After Sunday.',type:'website'},icons:{icon:'/favicon.svg',shortcut:'/favicon.svg'}};
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>){return <html lang="en" data-theme="dark"><body><ResumeProvider><a className="skip-link" href="#main-content">Skip to content</a><Header/><div id="main-content">{children}</div><Footer/></ResumeProvider></body></html>}
