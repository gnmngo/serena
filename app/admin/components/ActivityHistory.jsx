'use client';

import { useState, useEffect } from 'react';
import { Clock, User, CheckCircle2, AlertCircle, Edit, Trash2 } from 'lucide-react';
import { createClient } from '@/utils/supabase/client';

export function ActivityHistory({ tableName, recordId }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!tableName || !recordId) return;

    async function fetchLogs() {
      const supabase = createClient();
      
      // We don't have profiles table joined by default in trigger, 
      // but we can fetch the user ID and then maybe map it, 
      // or just show the ID. Since we are doing this client side, let's fetch logs.
      const { data, error } = await supabase
        .from('audit_logs')
        .select('*, admin:admin_id(email)')
        .eq('table_name', tableName)
        .eq('record_id', recordId)
        .order('created_at', { ascending: false });

      if (!error && data) {
        setLogs(data);
      }
      setLoading(false);
    }

    fetchLogs();
  }, [tableName, recordId]);

  if (loading) return <div className="p-4 text-sm text-gray-500 animate-pulse">Loading activity...</div>;
  if (!logs.length) return <div className="p-4 text-sm text-gray-500">No activity history found.</div>;

  const getActionIcon = (action) => {
    switch (action.toLowerCase()) {
      case 'insert': return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
      case 'update': return <Edit className="w-4 h-4 text-primary" />;
      case 'delete': return <Trash2 className="w-4 h-4 text-red-500" />;
      default: return <AlertCircle className="w-4 h-4 text-gray-500" />;
    }
  };

  const formatAction = (action) => {
    if (action === 'INSERT') return 'Created record';
    if (action === 'UPDATE') return 'Updated record';
    if (action === 'DELETE') return 'Deleted record';
    return action;
  };

  return (
    <div className="space-y-4">
      <h3 className="font-heading font-bold text-sm text-gray-900 flex items-center gap-2">
        <Clock className="w-4 h-4 text-gray-400" /> Activity History
      </h3>
      <div className="relative border-l border-gray-200 ml-3 space-y-6">
        {logs.map((log) => (
          <div key={log.id} className="relative pl-6">
            <span className="absolute -left-2.5 top-1 bg-white p-0.5 rounded-full border border-gray-200">
              {getActionIcon(log.action)}
            </span>
            <div className="flex flex-col">
              <span className="text-sm font-medium text-gray-900">
                {formatAction(log.action)}
              </span>
              <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                <span className="flex items-center gap-1 font-medium"><User className="w-3 h-3" /> {log.admin?.email || log.admin_id || 'System'}</span>
                <span>•</span>
                <span>{new Date(log.created_at).toLocaleString()}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
