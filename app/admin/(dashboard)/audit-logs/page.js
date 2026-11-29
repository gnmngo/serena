import Link from 'next/link';
import { Activity } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { fetchAuditLogs } from '@/lib/auditLogs';

export const metadata = { title: 'Audit Logs | IRAYA' };
export const dynamic = 'force-dynamic';

const PAGE_SIZE = 25;

const ACTION_STYLES = {
  CREATE: 'bg-emerald-100 text-emerald-700',
  INSERT: 'bg-emerald-100 text-emerald-700',
  UPDATE: 'bg-blue-100 text-blue-700',
  SOFT_DELETE: 'bg-amber-100 text-amber-700',
  RESTORE: 'bg-purple-100 text-purple-700',
  DELETE: 'bg-red-100 text-red-700',
  HARD_DELETE: 'bg-red-100 text-red-700',
};

function formatPH(value) {
  if (!value) return '—';
  return new Date(value).toLocaleString('en-PH', { timeZone: 'Asia/Manila', hour12: true });
}

export default async function AuditLogsPage({ searchParams }) {
  const params = await searchParams;
  const page = Math.max(1, parseInt(params?.page || '1', 10) || 1);
  const action = params?.action || '';
  const table = params?.table || '';

  const supabase = await createClient();
  const { rows, count, error } = await fetchAuditLogs(supabase, { limit: PAGE_SIZE, page, action, table });
  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE));
  const qs = (p) => {
    const sp = new URLSearchParams();
    if (action) sp.set('action', action);
    if (table) sp.set('table', table);
    sp.set('page', String(p));
    return `?${sp.toString()}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-start gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2"><Activity className="w-6 h-6 text-primary" /> Audit Logs</h1>
          <p className="text-sm text-gray-500">Every change to announcements, projects, budgets and documents is recorded automatically by the database.</p>
        </div>
        <Link href="/admin/audit-trail" className="text-sm text-primary hover:underline">Financial audit trail →</Link>
      </div>

      <form method="get" className="flex flex-wrap gap-3 bg-white border border-gray-200 rounded-xl p-4">
        <select name="action" defaultValue={action} className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white">
          <option value="">All actions</option>
          {['CREATE', 'UPDATE', 'SOFT_DELETE', 'RESTORE', 'HARD_DELETE', 'INSERT', 'DELETE'].map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
        <select name="table" defaultValue={table} className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white">
          <option value="">All tables</option>
          {['announcements', 'projects', 'budgets', 'documents'].map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <button type="submit" className="px-4 py-2 rounded-lg bg-primary text-white text-sm font-medium">Filter</button>
        {(action || table) && <Link href="/admin/audit-logs" className="px-4 py-2 text-sm text-gray-600 hover:text-primary">Clear</Link>}
      </form>

      {error && <div className="bg-red-50 border border-red-100 text-red-600 text-sm p-3 rounded-lg">Could not load audit logs: {error}</div>}

      <div className="bg-white border border-gray-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 text-left font-semibold">When (PH)</th>
              <th className="px-4 py-3 text-left font-semibold">User</th>
              <th className="px-4 py-3 text-left font-semibold">Action</th>
              <th className="px-4 py-3 text-left font-semibold">Table</th>
              <th className="px-4 py-3 text-left font-semibold">Record</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-gray-100 hover:bg-gray-50">
                <td className="px-4 py-2 whitespace-nowrap">{formatPH(r.when)}</td>
                <td className="px-4 py-2">{r.who}</td>
                <td className="px-4 py-2"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${ACTION_STYLES[r.action] || 'bg-gray-100 text-gray-700'}`}>{r.action}</span></td>
                <td className="px-4 py-2">{r.table_name}</td>
                <td className="px-4 py-2 font-mono text-xs text-gray-500">{String(r.record_id || '').slice(0, 8)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && !error && <div className="text-center py-10 text-gray-500">No audit records found.</div>}
      </div>

      <div className="flex items-center justify-between text-sm text-gray-600">
        <span>{count} record{count === 1 ? '' : 's'}</span>
        <div className="flex items-center gap-2">
          {page > 1 ? <Link href={qs(page - 1)} className="px-3 py-1.5 border border-gray-300 rounded-lg hover:bg-gray-50">Previous</Link> : <span className="px-3 py-1.5 border border-gray-200 rounded-lg text-gray-400">Previous</span>}
          <span>Page {Math.min(page, totalPages)} of {totalPages}</span>
          {page < totalPages ? <Link href={qs(page + 1)} className="px-3 py-1.5 border border-gray-300 rounded-lg hover:bg-gray-50">Next</Link> : <span className="px-3 py-1.5 border border-gray-200 rounded-lg text-gray-400">Next</span>}
        </div>
      </div>
    </div>
  );
}
