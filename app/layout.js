import { Inter, Outfit } from 'next/font/google';
import './globals.css';
import ToastProvider from './components/ToastProvider';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const outfit = Outfit({ subsets: ['latin'], variable: '--font-outfit' });

export const metadata = {
  title: {
    template: '%s | IRAYA',
    default: 'IRAYA - Student Council Portal',
  },
  description: 'Official Digital Governance and Transparency Portal of the IRAYA Student Council — College of Engineering and Computational Sciences, Partido State University. Inclusive, Responsible, Accountable, and Yearning for Action.',
  openGraph: {
    title: 'IRAYA - Student Council Portal',
    description: 'Official Student Council Portal of the College of Engineering and Computational Sciences, Partido State University.',
    url: 'https://iraya.edu.ph',
    siteName: 'IRAYA',
    locale: 'en_PH',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'IRAYA - Student Council Portal',
    description: 'Official Student Council Portal — CEC, Partido State University.',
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