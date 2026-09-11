import { ShieldCheck, FileText, PieChart, Users, CheckCircle2, AlertCircle, Calendar, TrendingUp, TrendingDown } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { createClient } from '../../lib/supabase/server';
import { BudgetAllocationChart, SpendingTimelineChart } from './DashboardCharts';

export const metadata = {
  title: 'Transparency Dashboard | IRAYA',
  description: 'Official Digital Governance Transparency Dashboard',
};

export default async function TransparencyDashboard() {
  const supabase = await createClient();

  // Fetch live finance summary
  const { data: finances } = await supabase
    .from('finances')
    .select('type, amount, title, transaction_date, category, created_at')
    .is('deleted_at', null)
    .order('created_at', { ascending: false });

  const { data: projects } = await supabase
    .from('projects')
    .select('id, status')
    .is('deleted_at', null)
    .eq('is_published', true);

  const { data: recentDocs } = await supabase
    .from('meeting_minutes')
    .select('id, title, meeting_date, created_at')
    .is('deleted_at', null)
    .eq('is_published', true)
    .order('created_at', { ascending: false })
    .limit(3);

  const { data: recentResolutions } = await supabase
    .from('resolutions')
    .select('id, title, resolution_number, created_at')
    .is('deleted_at', null)
    .eq('is_published', true)
    .order('created_at', { ascending: false })
    .limit(2);

  // Calculate real metrics
  const totalIncome = (finances || [])
    .filter(f => f.type === 'income')
    .reduce((sum, f) => sum + Number(f.amount), 0);

  const totalExpense = (finances || [])
    .filter(f => f.type === 'expense')
    .reduce((sum, f) => sum + Number(f.amount), 0);

  const balance = totalIncome - totalExpense;
  const completedProjects = (projects || []).filter(p => p.status === 'completed').length;
  const totalProjects = (projects || []).length;
  const totalRecords = (recentDocs?.length || 0) + (recentResolutions?.length || 0);

  const formatPHP = (n) => new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 }).format(n);

  // Combine recent records
  const recentRecords = [
    ...(recentDocs || []).map(d => ({
      title: d.title,
      type: 'Minutes',
      date: new Date(d.meeting_date || d.created_at).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' }),
      href: '/minutes',
      icon: Users,
    })),
    ...(recentResolutions || []).map(r => ({
      title: r.title,
      type: 'Resolution',
      date: new Date(r.created_at).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' }),
      href: '/resolutions',
      icon: FileText,
    })),
  ].sort(() => -1).slice(0, 4);

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <div className="bg-white border-b border-border py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 text-primary font-semibold mb-4">
            <ShieldCheck className="w-5 h-5" />
            <span>Digital Governance</span>
          </div>
          <h1 className="font-heading text-4xl font-bold mb-4">Transparency Dashboard</h1>
          <p className="text-gray-600 max-w-2xl text-lg">
            Welcome to the open records portal of the CEC Student Council — IRAYA.
            We believe every student has the right to know how their council operates.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 space-y-12">
        {/* Core Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="card p-6 bg-gradient-to-br from-primary to-primary-dark text-white shadow-xl shadow-primary/20">
            <h3 className="font-heading text-blue-100 font-semibold mb-2">Available Balance</h3>
            <div className="text-4xl font-bold mb-2">{formatPHP(balance)}</div>
            <p className="text-sm text-blue-100">
              {balance >= 0 ? (
                <span className="flex items-center gap-1"><TrendingUp className="w-3 h-3" /> Surplus</span>
              ) : (
                <span className="flex items-center gap-1"><TrendingDown className="w-3 h-3" /> Deficit</span>
              )}
            </p>
          </div>
          <div className="card p-6 flex flex-col justify-center">
            <div className="text-sm text-gray-500 font-medium mb-1">Total Income</div>
            <div className="text-3xl font-bold text-emerald-600 mb-2">{formatPHP(totalIncome)}</div>
            <div className="text-xs text-gray-500">{(finances || []).filter(f => f.type === 'income').length} transactions</div>
          </div>
          <div className="card p-6 flex flex-col justify-center">
            <div className="text-sm text-gray-500 font-medium mb-1">Total Expenses</div>
            <div className="text-3xl font-bold text-red-600 mb-2">{formatPHP(totalExpense)}</div>
            <div className="text-xs text-gray-500">{(finances || []).filter(f => f.type === 'expense').length} transactions</div>
          </div>
          <div className="card p-6 flex flex-col justify-center">
            <div className="text-sm text-gray-500 font-medium mb-1">Projects Completed</div>
            <div className="text-3xl font-bold text-gray-900 mb-2">{completedProjects}</div>
            <div className="flex items-center gap-1 text-sm text-success font-medium">
              <CheckCircle2 className="w-4 h-4" /> of {totalProjects} total
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="card p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-heading font-bold text-xl">Budget Allocation</h3>
              <Button variant="outline" size="sm" asChild>
                <Link href="/transparency/finances">Full Report</Link>
              </Button>
            </div>
            <BudgetAllocationChart />
          </div>
          <div className="card p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-heading font-bold text-xl">Spending Timeline</h3>
              <Button variant="outline" size="sm" asChild>
                <Link href="/transparency/finances">View Analytics</Link>
              </Button>
            </div>
            <SpendingTimelineChart />
          </div>
        </div>

        {/* Recent Records & Quick Links */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 card overflow-hidden">
            <div className="border-b border-border p-6 flex justify-between items-center">
              <h3 className="font-heading font-bold text-xl">Recent Public Records</h3>
            </div>
            <div className="divide-y divide-border">
              {recentRecords.length === 0 ? (
                <div className="p-8 text-center text-gray-400">No public records published yet.</div>
              ) : (
                recentRecords.map((record, i) => (
                  <Link key={i} href={record.href} className="p-6 flex items-start gap-4 hover:bg-gray-50 transition-colors block">
                    <div className="w-10 h-10 rounded-lg bg-blue-50 text-primary flex items-center justify-center shrink-0">
                      <record.icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-gray-900 mb-1">{record.title}</h4>
                      <div className="flex items-center gap-3 text-sm text-gray-500">
                        <span className="badge badge-info">{record.type}</span>
                        <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {record.date}</span>
                      </div>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="card p-6">
              <h3 className="font-heading font-bold text-lg mb-4">Transparency Directories</h3>
              <div className="space-y-3">
                <Link href="/transparency/finances" className="flex items-center justify-between p-3 rounded-lg border border-border hover:border-primary hover:text-primary transition-colors group">
                  <span className="font-medium">Financial Records</span>
                  <PieChart className="w-4 h-4 text-gray-400 group-hover:text-primary" />
                </Link>
                <Link href="/projects" className="flex items-center justify-between p-3 rounded-lg border border-border hover:border-primary hover:text-primary transition-colors group">
                  <span className="font-medium">Project Tracker</span>
                  <CheckCircle2 className="w-4 h-4 text-gray-400 group-hover:text-primary" />
                </Link>
                <Link href="/minutes" className="flex items-center justify-between p-3 rounded-lg border border-border hover:border-primary hover:text-primary transition-colors group">
                  <span className="font-medium">Meeting Minutes</span>
                  <Users className="w-4 h-4 text-gray-400 group-hover:text-primary" />
                </Link>
                <Link href="/resolutions" className="flex items-center justify-between p-3 rounded-lg border border-border hover:border-primary hover:text-primary transition-colors group">
                  <span className="font-medium">Council Resolutions</span>
                  <FileText className="w-4 h-4 text-gray-400 group-hover:text-primary" />
                </Link>
              </div>
            </div>

            <div className="card p-6 bg-yellow-50 border-yellow-200">
              <div className="flex gap-3">
                <AlertCircle className="w-5 h-5 text-warning shrink-0" />
                <div>
                  <h4 className="font-bold text-yellow-900 mb-1">Notice an inconsistency?</h4>
                  <p className="text-sm text-yellow-800 mb-3">Our goal is 100% transparency. If you find any discrepancies in our reports, please let us know.</p>
                  <Button size="sm" variant="outline" className="bg-white border-yellow-300 text-yellow-900 hover:bg-yellow-100" asChild>
                    <Link href="/feedback">Report Issue</Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}