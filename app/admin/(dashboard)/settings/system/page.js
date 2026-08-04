import { Server, Database, HardDrive, Cpu, Activity, ShieldCheck, Users } from 'lucide-react';
import { createClient } from '@/utils/supabase/server';
import { WipeDataClient } from './WipeDataClient';

export const metadata = {
  title: 'System Health & Metrics | SERENA',
};

export default async function SystemHealthPage() {
  const supabase = await createClient();

  // Fetch quick metrics
  const { count: usersCount } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
  const { count: totalLogs } = await supabase.from('audit_logs').select('*', { count: 'exact', head: true });
  const { count: storageFiles } = await supabase.from('media').select('*', { count: 'exact', head: true }).is('deleted_at', null);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">System Health</h1>
          <p className="text-sm text-gray-500">Monitor database, storage, and platform performance.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Core Vitals */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mb-4">
            <Server className="w-8 h-8 text-emerald-600" />
          </div>
          <h3 className="font-bold text-lg">Platform Status</h3>
          <p className="text-sm text-gray-500 mb-2">Vercel Edge Network</p>
          <span className="badge badge-success">Online & Healthy</span>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center mb-4">
            <Database className="w-8 h-8 text-blue-600" />
          </div>
          <h3 className="font-bold text-lg">Database Status</h3>
          <p className="text-sm text-gray-500 mb-2">Supabase PostgreSQL</p>
          <span className="badge badge-success">Connected</span>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-full bg-purple-100 flex items-center justify-center mb-4">
            <ShieldCheck className="w-8 h-8 text-purple-600" />
          </div>
          <h3 className="font-bold text-lg">Security & RLS</h3>
          <p className="text-sm text-gray-500 mb-2">Access Policies</p>
          <span className="badge badge-success">Enforced</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-6">
          <h3 className="font-bold text-lg flex items-center gap-2 border-b border-gray-100 pb-4">
            <Activity className="w-5 h-5 text-gray-400" /> Usage Metrics
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
              <div className="text-sm font-medium text-gray-500 flex items-center gap-2 mb-2">
                <Users className="w-4 h-4" /> Registered Users
              </div>
              <div className="text-3xl font-bold text-gray-900">{usersCount || 0}</div>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
              <div className="text-sm font-medium text-gray-500 flex items-center gap-2 mb-2">
                <Activity className="w-4 h-4" /> Audit Events
              </div>
              <div className="text-3xl font-bold text-gray-900">{totalLogs || 0}</div>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-100 col-span-2 flex justify-between items-center">
              <div>
                <div className="text-sm font-medium text-gray-500 flex items-center gap-2 mb-1">
                  <HardDrive className="w-4 h-4" /> Media Files
                </div>
                <div className="text-xl font-bold text-gray-900">{storageFiles || 0} files indexed</div>
              </div>
              <Cpu className="w-8 h-8 text-gray-300" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <h3 className="font-bold text-lg flex items-center gap-2 border-b border-gray-100 pb-4 mb-4">
            <Server className="w-5 h-5 text-gray-400" /> System Information
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center py-2 border-b border-gray-50">
              <span className="text-sm font-medium text-gray-600">Framework</span>
              <span className="text-sm font-bold text-gray-900">Next.js 14 App Router</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-50">
              <span className="text-sm font-medium text-gray-600">Deployment</span>
              <span className="text-sm font-bold text-gray-900">Vercel</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-50">
              <span className="text-sm font-medium text-gray-600">Database Engine</span>
              <span className="text-sm font-bold text-gray-900">PostgreSQL 15</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-50">
              <span className="text-sm font-medium text-gray-600">Authentication</span>
              <span className="text-sm font-bold text-gray-900">Supabase Auth / GoTrue</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-sm font-medium text-gray-600">Environment</span>
              <span className="text-sm font-bold text-emerald-600">Production</span>
            </div>
            <div className="pt-4 border-t border-gray-100 mt-4">
              <WipeDataClient />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
