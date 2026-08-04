import Link from 'next/link';
import Navbar from '../components/Navbar';

export default function PublicLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <footer className="bg-primary text-white py-12">
        <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="font-heading font-bold text-xl mb-4">Partido State University</h3>
            <p className="text-sm text-blue-200">
              College of Engineering and Computational Sciences Student Council
              Digital Governance Portal
            </p>
          </div>
          <div>
            <h4 className="font-bold mb-4 text-accent">Quick Links</h4>
            <ul className="space-y-2 text-sm text-blue-100">
              <li><Link href="/about" className="hover:text-white">About Us</Link></li>
              <li><Link href="/transparency" className="hover:text-white">Transparency Portal</Link></li>
              <li><Link href="/projects" className="hover:text-white">Projects</Link></li>
              <li><Link href="/feedback" className="hover:text-white">Feedback</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-4 text-accent">Resources</h4>
            <ul className="space-y-2 text-sm text-blue-100">
              <li><Link href="/documents" className="hover:text-white">Document Center</Link></li>
              <li><Link href="/minutes" className="hover:text-white">Meeting Minutes</Link></li>
              <li><Link href="/data" className="hover:text-white">Open Data</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-4 text-accent">Contact</h4>
            <p className="text-sm text-blue-100 mb-2">San Juan Bautista St.<br />Goa, Camarines Sur</p>
            <p className="text-sm text-blue-100">Email: cec.council@parsu.edu.ph</p>
          </div>
        </div>
        <div className="container mx-auto px-4 mt-8 pt-8 border-t border-blue-800 text-sm text-center text-blue-300">
          © {new Date().getFullYear()} Partido State University CEC Student Council. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
