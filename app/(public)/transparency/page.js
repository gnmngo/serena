import { ShieldCheck, FileText, PieChart, Users, CheckCircle2, AlertCircle, Calendar } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { BudgetAllocationChart, SpendingTimelineChart } from './DashboardCharts';

export const metadata = {
  title: 'Transparency Dashboard | SERENA',
  description: 'Official Digital Governance Transparency Dashboard',
};

export default function TransparencyDashboard() {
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
            Welcome to the open records portal of the Partido State University CEC Student Council. 
            We believe that every student has the right to know how their council operates.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 space-y-12">
        {/* Core Metrics & Transparency Score */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="card p-6 bg-gradient-to-br from-primary to-primary-dark text-white shadow-xl shadow-primary/20">
            <h3 className="font-heading text-blue-100 font-semibold mb-2">Transparency Score</h3>
            <div className="text-5xl font-bold mb-2">98<span className="text-2xl text-blue-200">/100</span></div>
            <p className="text-sm text-blue-100">Based on timely document publishing and financial liquidation.</p>
          </div>
          <div className="card p-6 flex flex-col justify-center">
            <div className="text-sm text-gray-500 font-medium mb-1">Annual Budget</div>
            <div className="text-3xl font-bold text-gray-900 mb-2">₱150,000</div>
            <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
              <div className="bg-primary h-full rounded-full" style={{ width: '45%' }} />
            </div>
            <div className="text-xs text-gray-500 mt-2">45% Utilized</div>
          </div>
          <div className="card p-6 flex flex-col justify-center">
            <div className="text-sm text-gray-500 font-medium mb-1">Projects Completed</div>
            <div className="text-3xl font-bold text-gray-900 mb-2">12</div>
            <div className="flex items-center gap-1 text-sm text-success font-medium">
              <CheckCircle2 className="w-4 h-4" /> 100% Success Rate
            </div>
          </div>
          <div className="card p-6 flex flex-col justify-center">
            <div className="text-sm text-gray-500 font-medium mb-1">Reports Published</div>
            <div className="text-3xl font-bold text-gray-900 mb-2">34</div>
            <div className="text-sm text-gray-500">Across 5 committees</div>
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

        {/* Recent Updates & Quick Links */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 card overflow-hidden">
            <div className="border-b border-border p-6 flex justify-between items-center">
              <h3 className="font-heading font-bold text-xl">Recent Public Records</h3>
              <Button variant="ghost" size="sm" className="text-primary">View All</Button>
            </div>
            <div className="divide-y divide-border">
              {[
                { title: 'Liquidation Report: CEC Hackathon', type: 'Finance', date: 'Oct 24, 2026', icon: PieChart },
                { title: 'Resolution No. 12: Student Welfare Fund', type: 'Resolution', date: 'Oct 20, 2026', icon: FileText },
                { title: 'Executive Committee Meeting Minutes', type: 'Minutes', date: 'Oct 15, 2026', icon: Users },
              ].map((record, i) => (
                <div key={i} className="p-6 flex items-start gap-4 hover:bg-gray-50 transition-colors">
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
                  <Button variant="outline" size="sm">Download</Button>
                </div>
              ))}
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