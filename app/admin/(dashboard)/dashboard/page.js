import { 
  Users, Activity, Wallet, FileText, Megaphone, 
  ArrowUpRight, Target, Clock, MessageSquare, AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export const metadata = {
  title: 'Dashboard | SERENA OS',
};

// Mock data
const stats = [
  { label: 'Active Projects', value: '12', change: '+2', trend: 'up', icon: Target, color: 'bg-blue-500' },
  { label: 'Unread Feedback', value: '8', change: '-3', trend: 'down', icon: MessageSquare, color: 'bg-amber-500' },
  { label: 'Budget Utilization', value: '45%', change: '+12%', trend: 'up', icon: Wallet, color: 'bg-emerald-500' },
  { label: 'Published Docs', value: '124', change: '+5', trend: 'up', icon: FileText, color: 'bg-purple-500' },
];

const recentActivity = [
  { id: 1, action: 'Published Announcement', target: 'Midterm Guidelines', time: '10 mins ago', user: 'Admin' },
  { id: 2, action: 'Updated Budget', target: 'Intramurals Fund', time: '1 hour ago', user: 'Finance Officer' },
  { id: 3, action: 'Approved Feedback', target: 'Library Hours Request', time: '3 hours ago', user: 'Admin' },
  { id: 4, action: 'Uploaded Document', target: 'Resolution 012.pdf', time: '5 hours ago', user: 'Secretary' },
];

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
          <p className="text-sm text-gray-500">Welcome back. Here is what's happening today.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="bg-white">View Public Portal</Button>
          <Button>Generate Report</Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 mb-1">{stat.label}</p>
              <div className="flex items-baseline gap-2">
                <h3 className="text-2xl font-bold text-gray-900">{stat.value}</h3>
                <span className={`text-xs font-medium ${stat.trend === 'up' ? 'text-emerald-600' : 'text-red-600'}`}>
                  {stat.change}
                </span>
              </div>
            </div>
            <div className={`w-12 h-12 rounded-full ${stat.color} bg-opacity-10 flex items-center justify-center`}>
              <stat.icon className={`w-6 h-6 ${stat.color.replace('bg-', 'text-')}`} />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quick Actions */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <Link href="/admin/announcements" className="flex flex-col items-center justify-center p-4 rounded-xl border border-gray-100 hover:border-primary hover:bg-blue-50 transition-colors group">
                <Megaphone className="w-6 h-6 text-gray-400 group-hover:text-primary mb-2" />
                <span className="text-sm font-medium text-gray-700 group-hover:text-primary">New Post</span>
              </Link>
              <Link href="/admin/documents" className="flex flex-col items-center justify-center p-4 rounded-xl border border-gray-100 hover:border-primary hover:bg-blue-50 transition-colors group">
                <FileText className="w-6 h-6 text-gray-400 group-hover:text-primary mb-2" />
                <span className="text-sm font-medium text-gray-700 group-hover:text-primary">Upload Doc</span>
              </Link>
              <Link href="/admin/projects" className="flex flex-col items-center justify-center p-4 rounded-xl border border-gray-100 hover:border-primary hover:bg-blue-50 transition-colors group">
                <Target className="w-6 h-6 text-gray-400 group-hover:text-primary mb-2" />
                <span className="text-sm font-medium text-gray-700 group-hover:text-primary">Update Project</span>
              </Link>
              <Link href="/admin/finances" className="flex flex-col items-center justify-center p-4 rounded-xl border border-gray-100 hover:border-primary hover:bg-blue-50 transition-colors group">
                <Wallet className="w-6 h-6 text-gray-400 group-hover:text-primary mb-2" />
                <span className="text-sm font-medium text-gray-700 group-hover:text-primary">Add Expense</span>
              </Link>
            </div>
          </div>

          {/* System Health & Pending Approvals */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
             <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
               <div className="flex justify-between items-center mb-4">
                 <h3 className="text-lg font-bold text-gray-900">Feedback Queue</h3>
                 <span className="bg-amber-100 text-amber-700 text-xs font-bold px-2 py-1 rounded">8 Pending</span>
               </div>
               <div className="space-y-4">
                 {[1,2,3].map(i => (
                   <div key={i} className="flex justify-between items-start pb-4 border-b border-gray-100 last:border-0 last:pb-0">
                     <div>
                       <p className="text-sm font-medium text-gray-900">Request for more electric fans</p>
                       <p className="text-xs text-gray-500">Facilities • 2 hrs ago</p>
                     </div>
                     <Button variant="ghost" size="sm" className="text-primary h-8 px-2">Review</Button>
                   </div>
                 ))}
               </div>
             </div>

             <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
               <h3 className="text-lg font-bold text-gray-900 mb-4">System Health</h3>
               <div className="space-y-4">
                 <div className="flex justify-between items-center">
                   <div className="flex items-center gap-2">
                     <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                     <span className="text-sm font-medium text-gray-700">Database Connection</span>
                   </div>
                   <span className="text-sm text-emerald-600 font-medium">Healthy</span>
                 </div>
                 <div className="flex justify-between items-center">
                   <div className="flex items-center gap-2">
                     <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                     <span className="text-sm font-medium text-gray-700">Storage Usage</span>
                   </div>
                   <span className="text-sm text-gray-600 font-medium">45% (2.2GB)</span>
                 </div>
                 <div className="flex justify-between items-center">
                   <div className="flex items-center gap-2">
                     <div className="w-2 h-2 rounded-full bg-amber-500"></div>
                     <span className="text-sm font-medium text-gray-700">Missing Analytics</span>
                   </div>
                   <span className="text-sm text-amber-600 font-medium">Needs sync</span>
                 </div>
               </div>
             </div>
          </div>
        </div>

        {/* Sidebar Area */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-gray-900">Audit Trail</h3>
              <Link href="/admin/audit-logs" className="text-sm text-primary hover:underline flex items-center gap-1">
                View all <ArrowUpRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="space-y-4 relative before:absolute before:inset-0 before:ml-2.5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-gray-200 before:to-transparent">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                  <div className="flex items-center justify-center w-5 h-5 rounded-full border border-white bg-gray-200 group-[.is-active]:bg-primary text-slate-500 group-[.is-active]:text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                    <Clock className="w-3 h-3" />
                  </div>
                  <div className="w-[calc(100%-2rem)] md:w-[calc(50%-1.5rem)] bg-white border border-gray-100 p-3 rounded-lg shadow-sm">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-gray-900 text-xs">{activity.user}</span>
                      <time className="text-[10px] font-medium text-gray-500">{activity.time}</time>
                    </div>
                    <div className="text-xs text-gray-600">
                      {activity.action}: <span className="font-medium text-gray-900">{activity.target}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}