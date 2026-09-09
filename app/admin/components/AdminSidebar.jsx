'use client';
import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, Home, Megaphone, Target, Users, Shield, 
  Wallet, FileText, Scale, FolderOpen, Image as ImageIcon, 
  Download, Database, MessageSquare, Calendar, BarChart2, 
  PieChart, Activity, Settings, LogOut, ChevronDown, ChevronRight
} from 'lucide-react';
import { logout } from '../../actions/auth';

const navigation = [
  { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
  { name: 'Homepage Builder', href: '/admin/homepage', icon: Home },
  {
    name: 'Content Management',
    icon: FolderOpen,
    children: [
      { name: 'Announcements', href: '/admin/announcements', icon: Megaphone },
      { name: 'Projects', href: '/admin/projects', icon: Target },
      { name: 'Events', href: '/admin/events', icon: Calendar },
    ],
  },
  {
    name: 'Organization',
    icon: Users,
    children: [
      { name: 'Committees', href: '/admin/committees', icon: Users },
      { name: 'Officers', href: '/admin/officers', icon: Shield },
    ],
  },
  { name: 'Financial Management', href: '/admin/finances', icon: Wallet },
  {
    name: 'Official Records',
    icon: FileText,
    children: [
      { name: 'Meeting Minutes', href: '/admin/minutes', icon: FileText },
      { name: 'Resolutions', href: '/admin/resolutions', icon: Scale },
      { name: 'Documents', href: '/admin/documents', icon: FolderOpen },
    ],
  },
  {
    name: 'Resources',
    icon: Database,
    children: [
      { name: 'Media Library', href: '/admin/media', icon: ImageIcon },
      { name: 'Open Data', href: '/admin/data', icon: Database },
      { name: 'Downloads', href: '/admin/downloads', icon: Download },
    ],
  },
  { name: 'Feedback Tracker', href: '/admin/feedback', icon: MessageSquare },
  {
    name: 'System & Analytics',
    icon: Settings,
    children: [
      { name: 'Reports', href: '/admin/reports', icon: BarChart2 },
      { name: 'Analytics', href: '/admin/analytics', icon: PieChart },
      { name: 'Users', href: '/admin/users', icon: Users },
      { name: 'Audit Logs', href: '/admin/audit-logs', icon: Activity },
      { name: 'Settings', href: '/admin/settings', icon: Settings },
    ],
  },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const [expanded, setExpanded] = useState({});

  const toggleExpand = (name) => {
    setExpanded(prev => ({ ...prev, [name]: !prev[name] }));
  };

  return (
    <aside className="w-64 bg-gray-900 text-gray-300 h-screen flex flex-col flex-shrink-0 transition-all duration-300 overflow-y-auto">
      <div className="p-4 flex flex-col items-center gap-2 bg-gray-950 sticky top-0 z-10 border-b border-gray-800">
        <Link href="/admin/dashboard" className="flex flex-col items-center gap-1">
          <Image
            src="/iraya-logo.png"
            alt="IRAYA"
            width={64}
            height={64}
            className="object-contain"
          />
          <h2 className="text-white font-bold tracking-wide text-sm">IRAYA</h2>
          <p className="text-xs text-gray-500 text-center leading-tight">
            Inclusive · Responsible · Accountable<br />Yearning for Action
          </p>
        </Link>
        <div className="flex items-center gap-2 mt-1 pt-2 border-t border-gray-800 w-full justify-center">
          <Image src="/cec-logo.png" alt="CEC" width={20} height={20} className="object-contain opacity-60" />
          <p className="text-xs text-gray-500">CEC · Partido State University</p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {navigation.map((item) => {
          const isActive = pathname === item.href || item.children?.some(c => pathname === c.href);
          const isExpanded = expanded[item.name] || isActive;

          if (item.children) {
            return (
              <div key={item.name} className="space-y-1">
                <button
                  onClick={() => toggleExpand(item.name)}
                  className={`w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                    isActive ? 'text-white bg-gray-800/50' : 'hover:bg-gray-800 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <item.icon className={`w-5 h-5 ${isActive ? 'text-primary' : 'text-gray-400'}`} />
                    {item.name}
                  </div>
                  {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </button>
                {isExpanded && (
                  <div className="pl-11 pr-3 space-y-1 mt-1">
                    {item.children.map((child) => {
                      const isChildActive = pathname === child.href;
                      return (
                        <Link
                          key={child.name}
                          href={child.href}
                          className={`flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                            isChildActive
                              ? 'bg-primary text-white'
                              : 'text-gray-400 hover:text-white hover:bg-gray-800'
                          }`}
                        >
                          <child.icon className="w-4 h-4" />
                          {child.name}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                isActive
                  ? 'bg-primary text-white'
                  : 'hover:bg-gray-800 hover:text-white'
              }`}
            >
              <item.icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-gray-400'}`} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 bg-gray-950 mt-auto">
        <form action={logout}>
          <button type="submit" className="flex items-center gap-3 px-3 py-2 w-full text-sm font-medium text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors">
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </form>
      </div>
    </aside>
  );
}
