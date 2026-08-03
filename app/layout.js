import { Inter, Outfit } from 'next/font/google';
import './globals.css';
import ToastProvider from './components/ToastProvider';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const outfit = Outfit({ subsets: ['latin'], variable: '--font-outfit' });

export const metadata = {
  title: {
    template: '%s | SERENA OS',
    default: 'SERENA OS - Transparency Portal',
  },
  description: 'Official Digital Governance and Transparency Portal of the College of Engineering and Computational Sciences Student Council at Partido State University.',
  openGraph: {
    title: 'SERENA OS - Transparency Portal',
    description: 'Official Digital Governance and Transparency Portal.',
    url: 'https://serena.edu.ph',
    siteName: 'SERENA OS',
    locale: 'en_PH',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SERENA OS - Transparency Portal',
    description: 'Official Digital Governance and Transparency Portal.',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable}`}>
      <body className="antialiased font-sans bg-background text-foreground">
        <ToastProvider />
        {children}
      </body>
    </html>
  );
}