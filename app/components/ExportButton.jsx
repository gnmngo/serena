'use client';

import { toast } from 'sonner';
import { ExportToCsv } from '@/lib/export';

export default function ExportButton({ data, fileName = 'budget_transactions.csv' }) {
  const handleExport = () => {
    if (!data || data.length === 0) {
      toast.error('No data to export');
      return;
    }
    ExportToCsv(data, fileName);
  };

  return (
    <button onClick={handleExport} className="btn-secondary">
      📥 Export CSV
    </button>
  );
}