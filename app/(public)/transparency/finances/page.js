import { Download, FileText, TrendingUp, PieChart as PieChartIcon, Activity, Receipt } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { IncomeExpenseTrendChart, DetailedAllocationChart } from './FinanceCharts';
import Link from 'next/link';

export const metadata = {
  title: 'Financial Transparency | SERENA',
  description: 'Official Financial Records of the CEC Student Council',
};

export default function FinancesPage() {
  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <div className="bg-white border-b border-border py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 text-primary font-semibold mb-4">
                <TrendingUp className="w-5 h-5" />
                <span><Link href="/transparency" className="hover:underline">Transparency</Link> / Financials</span>
              </div>
              <h1 className="font-heading text-4xl font-bold mb-4">Financial Transparency</h1>
              <p className="text-gray-600 max-w-2xl text-lg">
                Complete and open access to the Student Council&apos;s budgets, income sources, expenses, and liquidation reports.
              </p>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="flex items-center gap-2">
                <Download className="w-4 h-4" /> Export CSV
              </Button>
              <Button className="flex items-center gap-2 bg-primary hover:bg-primary-dark">
                <Download className="w-4 h-4" /> Download PDF Report
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 space-y-12">
        {/* Core Financial Snapshot */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="card p-6 border-l-4 border-l-primary">
            <div className="text-sm text-gray-500 font-medium mb-1">Total Annual Budget</div>
            <div className="text-3xl font-bold text-gray-900 mb-1">₱150,000</div>
            <div className="text-sm text-blue-600">A.Y. 2026-2027</div>
          </div>
          <div className="card p-6 border-l-4 border-l-success">
            <div className="text-sm text-gray-500 font-medium mb-1">Total Income Collected</div>
            <div className="text-3xl font-bold text-gray-900 mb-1">₱160,000</div>
            <div className="text-sm text-success">Including sponsorships</div>
          </div>
          <div className="card p-6 border-l-4 border-l-danger">
            <div className="text-sm text-gray-500 font-medium mb-1">Total Expenses</div>
            <div className="text-3xl font-bold text-gray-900 mb-1">₱65,000</div>
            <div className="text-sm text-gray-500">Across 24 transactions</div>
          </div>
          <div className="card p-6 border-l-4 border-l-warning">
            <div className="text-sm text-gray-500 font-medium mb-1">Remaining Budget</div>
            <div className="text-3xl font-bold text-gray-900 mb-1">₱85,000</div>
            <div className="text-sm text-gray-500">Available for 2nd Sem</div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-6">
              <Activity className="w-5 h-5 text-primary" />
              <h3 className="font-heading font-bold text-xl">Income vs. Expense Trend</h3>
            </div>
            <IncomeExpenseTrendChart />
          </div>
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-6">
              <PieChartIcon className="w-5 h-5 text-primary" />
              <h3 className="font-heading font-bold text-xl">Budget Allocation</h3>
            </div>
            <div className="flex flex-col md:flex-row items-center gap-8">
              <div className="flex-1 w-full">
                <DetailedAllocationChart />
              </div>
              <div className="flex-1 w-full space-y-4">
                {[
                  { name: 'Events & Activities', value: 50000, color: 'bg-blue-800' },
                  { name: 'Student Welfare', value: 35000, color: 'bg-emerald-500' },
                  { name: 'Academic Programs', value: 30000, color: 'bg-amber-500' },
                  { name: 'Operations', value: 20000, color: 'bg-red-600' },
                  { name: 'Office Supplies', value: 15000, color: 'bg-yellow-400' },
                ].map((item, i) => (
                  <div key={i}>
                    <div className="flex justify-between text-sm mb-1">
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${item.color}`} />
                        <span className="font-medium text-gray-700">{item.name}</span>
                      </div>
                      <span className="font-bold">₱{item.value.toLocaleString()}</span>
                    </div>
                    <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                      <div className={`h-full ${item.color}`} style={{ width: `${(item.value / 150000) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Downloadable Reports & Liquidations */}
        <div>
          <h2 className="font-heading text-2xl font-bold mb-6 flex items-center gap-2">
            <FileText className="w-6 h-6 text-primary" />
            Official Financial Reports
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { title: 'Mid-Year Financial Report 2026', type: 'Summary Report', size: '2.4 MB', date: 'Oct 30, 2026' },
              { title: 'CEC Hackathon Liquidation', type: 'Liquidation', size: '1.1 MB', date: 'Oct 24, 2026' },
              { title: '1st Semester Operational Expenses', type: 'Expense Report', size: '3.5 MB', date: 'Oct 15, 2026' },
              { title: 'Approved Annual Budget 2026-2027', type: 'Budget Plan', size: '1.8 MB', date: 'Aug 05, 2026' },
            ].map((doc, i) => (
              <div key={i} className="card p-5 hover:border-primary transition-colors group">
                <div className="flex justify-between items-start mb-4">
                  <div className="p-3 bg-blue-50 rounded-lg text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                    <Receipt className="w-6 h-6" />
                  </div>
                  <span className="badge badge-info">{doc.type}</span>
                </div>
                <h4 className="font-bold text-gray-900 mb-2">{doc.title}</h4>
                <div className="flex justify-between items-center text-sm text-gray-500 mb-4">
                  <span>{doc.date}</span>
                  <span>{doc.size}</span>
                </div>
                <Button variant="outline" className="w-full group-hover:bg-blue-50 group-hover:border-primary group-hover:text-primary transition-colors">
                  <Download className="w-4 h-4 mr-2" /> Download PDF
                </Button>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
