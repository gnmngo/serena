import Link from 'next/link';
import Image from 'next/image';
import { Menu } from 'lucide-react';
import { Button } from './ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';

export default function Navbar() {
  return (
    <nav className="bg-white border-b border-border sticky top-0 z-50 shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <Link href="/" className="flex items-center gap-3 group">
              <Image
                src="/iraya-logo.png"
                alt="IRAYA"
                width={48}
                height={48}
                className="object-contain"
              />
              <div>
                <div className="font-heading font-bold text-lg leading-none tracking-tight text-primary">IRAYA</div>
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Student Council Portal</div>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-6">
            <Link href="/" className="text-sm font-medium hover:text-primary transition-colors">Home</Link>
            <Link href="/about" className="text-sm font-medium hover:text-primary transition-colors">About</Link>
            <Link href="/transparency" className="text-sm font-medium hover:text-primary transition-colors">Transparency</Link>
            <Link href="/projects" className="text-sm font-medium hover:text-primary transition-colors">Projects</Link>
            
            <DropdownMenu>
              <DropdownMenuTrigger className="text-sm font-medium hover:text-primary transition-colors flex items-center gap-1 outline-none">
                Council
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 bg-white border border-border shadow-lg">
                <DropdownMenuItem asChild><Link href="/committees" className="cursor-pointer">Committees</Link></DropdownMenuItem>
                <DropdownMenuItem asChild><Link href="/officers" className="cursor-pointer">Officers</Link></DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger className="text-sm font-medium hover:text-primary transition-colors flex items-center gap-1 outline-none">
                Records
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 bg-white border border-border shadow-lg">
                <DropdownMenuItem asChild><Link href="/documents" className="cursor-pointer">Documents</Link></DropdownMenuItem>
                <DropdownMenuItem asChild><Link href="/resolutions" className="cursor-pointer">Resolutions</Link></DropdownMenuItem>
                <DropdownMenuItem asChild><Link href="/minutes" className="cursor-pointer">Meeting Minutes</Link></DropdownMenuItem>
                <DropdownMenuItem asChild><Link href="/announcements" className="cursor-pointer">Announcements</Link></DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Link href="/data" className="text-sm font-medium hover:text-primary transition-colors">Open Data</Link>
            <Link href="/feedback" className="text-sm font-medium hover:text-primary transition-colors">Feedback</Link>
            
            <Button asChild variant="outline" className="ml-4 border-primary text-primary hover:bg-primary hover:text-white">
              <Link href="/admin/login">Admin Access</Link>
            </Button>
          </div>

          {/* Mobile Navigation Toggle */}
          <div className="lg:hidden">
            <Button variant="ghost" size="icon">
              <Menu className="w-6 h-6" />
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}