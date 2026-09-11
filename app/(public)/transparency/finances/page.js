import { Download, FileText, TrendingUp, PieChart as PieChartIcon, Activity, Receipt, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { IncomeExpenseTrendChart, DetailedAllocationChart } from './FinanceCharts';
import Link from 'next/link';
import { createClient } from '../../../lib/supabase/server';

export const metadata = {
  title: 'Financial Transparency | IRAYA',
  description: 'Official Financial Records of the CEC Student Council',
};

export default async function FinancesPage() {
  const supabase = await createClient();

  const { data: finances } = await supabase
    .from('finances')
    .select('*')
    .is('deleted_at', null)
    .order('transaction_date', { ascending: false });

  const { data: documents } = await supabase
    .from('documents')
    .select('id, title, file_url, category, created_at')
    .is('deleted_at', null)
    .eq('is_published', true)
    .in('category', ['Report', 'Liquidation', 'Budget Plan', 'Expense Report', 'Financial'])
    .order('created_at', { ascending: false })
    .limit(6);

  const records = finances || [];
  const totalIncome = records.filter(f => f.type === 'income').reduce((s, f) => s + Number(f.amount), 0);
  const totalExpense = records.filter(f => f.type === 'expense').reduce((s, f) => s + Number(f.amount), 0);
  const balance = totalIncome - totalExpense;
  const txCount = records.length;

  const formatPHP = (n) =>
    new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 }).format(n);

  // Group expenses by category for the breakdown
  const categoryMap = {};
  records.filter(f => f.type === 'expense').forEach(f => {
    const cat = f.category || 'Other';
    categoryMap[cat] = (categoryMap[cat] || 0) + Number(f.amount);
  });
  const categoryBreakdown = Object.entries(categoryMap)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  const colors = ['bg-blue-800', 'bg-emerald-500', 'bg-amber-500', 'bg-red-600', 'bg-yellow-400'];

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
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 space-y-12">
        {/* Core Financial Snapshot */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="card p-6 border-l-4 border-l-primary">
            <div className="text-sm text-gray-500 font-medium mb-1">Total Income</div>
            <div className="text-3xl font-bold text-emerald-600 mb-1">{formatPHP(totalIncome)}</div>
            <div className="text-sm text-gray-500">{records.filter(f => f.type === 'income').length} income records</div>
          </div>
          <div className="card p-6 border-l-4 border-l-red-500">
            <div className="text-sm text-gray-500 font-medium mb-1">Total Expenses</div>
            <div className="text-3xl font-bold text-red-600 mb-1">{formatPHP(totalExpense)}</div>
            <div className="text-sm text-gray-500">{records.filter(f => f.type === 'expense').length} expense records</div>
          </div>
          <div className="card p-6 border-l-4 border-l-success">
            <div className="text-sm text-gray-500 font-medium mb-1">Available Balance</div>
            <div className={`text-3xl font-bold mb-1 ${balance >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>{formatPHP(balance)}</div>
            <div className="text-sm text-gray-500">{balance >= 0 ? 'Surplus' : 'Deficit'}</div>
          </div>
          <div className="card p-6 border-l-4 border-l-warning">
            <div className="text-sm text-gray-500 font-medium mb-1">Total Transactions</div>
            <div className="text-3xl font-bold text-gray-900 mb-1">{txCount}</div>
            <div className="text-sm text-gray-500">All recorded</div>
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
              <h3 className="font-heading font-bold text-xl">Expense Breakdown by Category</h3>
            </div>
            {categoryBreakdown.length === 0 ? (
              <div className="text-center py-8 text-gray-400">No expense data yet.</div>
            ) : (
              <div className="space-y-4">
                {categoryBreakdown.map(([name, value], i) => (
                  <div key={name}>
                    <div className="flex justify-between text-sm mb-1">
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${colors[i] || 'bg-gray-400'}`} />
                        <span className="font-medium text-gray-700">{name}</span>
                      </div>
                      <span className="font-bold">{formatPHP(value)}</span>
                    </div>
                    <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${colors[i] || 'bg-gray-400'}`}
                        style={{ width: `${totalExpense > 0 ? (value / totalExpense) * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Transaction Log */}
        <div>
          <h2 className="font-heading text-2xl font-bold mb-6 flex items-center gap-2">
            <FileText className="w-6 h-6 text-primary" />
            Transaction Log
          </h2>
          {records.length === 0 ? (
            <div className="card p-12 text-center text-gray-400">No financial records published yet.</div>
          ) : (
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="text-left px-6 py-3 font-semibold text-gray-600">Title</th>
                      <th className="text-left px-6 py-3 font-semibold text-gray-600">Category</th>
                      <th className="text-left px-6 py-3 font-semibold text-gray-600">Type</th>
                      <th className="text-right px-6 py-3 font-semibold text-gray-600">Amount</th>
                      <th className="text-left px-6 py-3 font-semibold text-gray-600">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {records.map(f => (
                      <tr key={f.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 font-medium text-gray-900">{f.title}</td>
                        <td className="px-6 py-4 text-gray-500">{f.category || '—'}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            f.type === 'income'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-red-50 text-red-700'
                          }`}>
                            {f.type === 'income' ? '↑ Income' : '↓ Expense'}
                          </span>
                        </td>
                        <td className={`px-6 py-4 text-right font-bold ${f.type === 'income' ? 'text-emerald-600' : 'text-red-600'}`}>
                          {f.type === 'income' ? '+' : '-'}{formatPHP(Number(f.amount))}
                        </td>
                        <td className="px-6 py-4 text-gray-500">
                          {f.transaction_date
                            ? new Date(f.transaction_date).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })
                            : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Official Documents */}
        {documents && documents.length > 0 && (
          <div>
            <h2 className="font-heading text-2xl font-bold mb-6 flex items-center gap-2">
              <Receipt className="w-6 h-6 text-primary" />
              Official Financial Documents
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {documents.map(doc => (
                <div key={doc.id} className="card p-5 hover:border-primary transition-colors group">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-3 bg-blue-50 rounded-lg text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                      <Receipt className="w-6 h-6" />
                    </div>
                    <span className="badge badge-info">{doc.category}</span>
                  </div>
                  <h4 className="font-bold text-gray-900 mb-2">{doc.title}</h4>
                  <div className="text-sm text-gray-500 mb-4">
                    {new Date(doc.created_at).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </div>
                  {doc.file_url ? (
                    <a href={doc.file_url} target="_blank" rel="noopener noreferrer">
                      <Button variant="outline" className="w-full group-hover:bg-blue-50 group-hover:border-primary group-hover:text-primary transition-colors">
                        <Download className="w-4 h-4 mr-2" /> Download
                      </Button>
                    </a>
                  ) : (
                    <Button variant="outline" disabled className="w-full">No file attached</Button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
