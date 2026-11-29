'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Megaphone, FolderKanban, CalendarDays, Users, FileText, MessageSquare, Loader2, RefreshCw,
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from 'recharts';
import { Button } from '@/components/ui/button';
import { getAnalytics } from '@/actions/analytics';
import { toast } from 'sonner';

const COLORS = ['#2563EB', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#EC4899', '#6B7280'];
const peso = (n) => `₱${Number(n || 0).toLocaleString('en-PH', { maximumFractionDigits: 2 })}`;
const prettify = (s) => String(s).replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

function StatCard({ label, value, icon: Icon, color }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-4">
      <div className={`p-3 rounded-lg ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-xs text-gray-500">{label}</p>
        <p className="text-2xl font-bold text-gray-900">{Number(value || 0).toLocaleString()}</p>
      </div>
    </div>
  );
}

function ChartCard({ title, empty, emptyText, children }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <h3 className="text-sm font-semibold text-gray-900 mb-3">{title}</h3>
      {empty ? (
        <div className="h-64 flex items-center justify-center text-sm text-gray-500">{emptyText}</div>
      ) : (
        <div className="h-64">{children}</div>
      )}
    </div>
  );
}

function StatusPie({ data }) {
  const rows = data.map((d) => ({ ...d, name: prettify(d.name) }));
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie data={rows} dataKey="value" nameKey="name" outerRadius={85} label={(e) => e.value}>
          {rows.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}

export default function AnalyticsAdminPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const loadStats = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const res = await getAnalytics();
      if (res?.error) {
        setStats(null);
        setLoadError(res.error);
        toast.error(res.error);
      } else {
        setStats(res);
      }
    } catch {
      setStats(null);
      setLoadError('Failed to load analytics.');
      toast.error('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    async function load() {
      await loadStats();
    }
    load();
  }, [loadStats]);

  const header = (
    <div className="flex justify-between items-center">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
        <p className="text-sm text-gray-500">Live overview of council content, finances and engagement.</p>
      </div>
      <Button variant="outline" onClick={loadStats} disabled={loading} className="flex items-center gap-2">
        <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
      </Button>
    </div>
  );

  if (loading && !stats) {
    return (
      <div className="space-y-6">
        {header}
        <div className="flex items-center justify-center py-24 text-gray-500 gap-2">
          <Loader2 className="w-5 h-5 animate-spin" /> Loading analytics...
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="space-y-6">
        {header}
        <div className="py-24 text-center text-sm text-red-600">{loadError || 'No analytics available.'}</div>
      </div>
    );
  }

  const { counts, finance, projectsByStatus, feedbackByStatus, pageViews } = stats;
  const hasFinance = finance.income > 0 || finance.expense > 0;
  const financeBars = [
    { name: 'Income', amount: finance.income },
    { name: 'Expense', amount: finance.expense },
  ];
  const hasPageViews = Array.isArray(pageViews) && pageViews.some((p) => p.views > 0);
  const net = finance.income - finance.expense;

  return (
    <div className="space-y-6">
      {header}

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard label="Announcements" value={counts.announcements} icon={Megaphone} color="bg-blue-50 text-blue-600" />
        <StatCard label="Projects" value={counts.projects} icon={FolderKanban} color="bg-green-50 text-green-600" />
        <StatCard label="Events" value={counts.events} icon={CalendarDays} color="bg-purple-50 text-purple-600" />
        <StatCard label="Officers" value={counts.officers} icon={Users} color="bg-amber-50 text-amber-600" />
        <StatCard label="Documents" value={counts.documents} icon={FileText} color="bg-cyan-50 text-cyan-600" />
        <StatCard label="Pending feedback" value={counts.pendingFeedback} icon={MessageSquare} color="bg-red-50 text-red-600" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-xs text-gray-500">Total income</p>
          <p className="text-xl font-bold text-green-600">{peso(finance.income)}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-xs text-gray-500">Total expenses</p>
          <p className="text-xl font-bold text-red-600">{peso(finance.expense)}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-xs text-gray-500">Net balance</p>
          <p className={`text-xl font-bold ${net < 0 ? 'text-red-600' : 'text-gray-900'}`}>{peso(net)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard title="Income vs expense" empty={!hasFinance} emptyText="No financial transactions yet.">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={financeBars}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis tickFormatter={(v) => `₱${Number(v).toLocaleString()}`} width={80} />
              <Tooltip formatter={(v) => peso(v)} />
              <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
                <Cell fill="#10B981" />
                <Cell fill="#EF4444" />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Monthly finance trend" empty={finance.monthly.length === 0} emptyText="No monthly data yet.">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={finance.monthly}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis tickFormatter={(v) => `₱${Number(v).toLocaleString()}`} width={80} />
              <Tooltip formatter={(v) => peso(v)} />
              <Legend />
              <Line type="monotone" dataKey="income" name="Income" stroke="#10B981" strokeWidth={2} />
              <Line type="monotone" dataKey="expense" name="Expense" stroke="#EF4444" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Projects by status" empty={projectsByStatus.length === 0} emptyText="No projects yet.">
          <StatusPie data={projectsByStatus} />
        </ChartCard>

        <ChartCard title="Feedback by status" empty={feedbackByStatus.length === 0} emptyText="No feedback yet.">
          <StatusPie data={feedbackByStatus} />
        </ChartCard>
      </div>

      <ChartCard
        title="Page views – last 14 days"
        empty={!hasPageViews}
        emptyText="No page-view data yet."
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={pageViews || []}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" tickFormatter={(d) => String(d).slice(5)} />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Line type="monotone" dataKey="views" name="Views" stroke="#2563EB" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  );
}
