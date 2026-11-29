'use client';

import { useState, useEffect, useCallback } from 'react';
import { FileText, FileSpreadsheet, FileDown, Loader2, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getReportData } from '@/actions/reports';
import { toast } from 'sonner';

const REPORT_TYPES = [
  { value: 'finances', label: 'Financial transactions' },
  { value: 'projects', label: 'Projects' },
  { value: 'announcements', label: 'Announcements' },
  { value: 'minutes', label: 'Meeting minutes' },
  { value: 'officers', label: 'Officers & committees' },
  { value: 'feedback', label: 'Feedback' },
];

const PDF_TITLE = 'IRAYA – CEC Student Council, Partido State University';

function toCsv(columns, rows) {
  const esc = (v) => {
    const s = v === null || v === undefined ? '' : String(v);
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [columns.map((c) => esc(c.label)).join(',')];
  for (const r of rows) lines.push(columns.map((c) => esc(r[c.key])).join(','));
  return '\uFEFF' + lines.join('\r\n');
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function ReportsAdminPage() {
  const [type, setType] = useState('finances');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [rows, setRows] = useState([]);
  const [columns, setColumns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [exporting, setExporting] = useState('');

  const loadReport = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const res = await getReportData(type, { from, to });
      if (res?.error) {
        setRows([]);
        setColumns([]);
        setLoadError(res.error);
        toast.error(res.error);
      } else {
        setRows(res.data || []);
        setColumns(res.columns || []);
      }
    } catch {
      setRows([]);
      setColumns([]);
      setLoadError('Failed to load report data.');
      toast.error('Failed to load report data');
    } finally {
      setLoading(false);
    }
  }, [type, from, to]);

  useEffect(() => {
    async function load() {
      await loadReport();
    }
    load();
  }, [loadReport]);

  const typeLabel = REPORT_TYPES.find((t) => t.value === type)?.label || type;
  const baseName = `${type}-report-${new Date().toISOString().slice(0, 10)}`;
  const canExport = !loading && rows.length > 0;
  const rangeText = from || to ? `${from || 'start'} to ${to || 'present'}` : 'All dates';

  const exportCsv = () => {
    setExporting('csv');
    try {
      downloadBlob(new Blob([toCsv(columns, rows)], { type: 'text/csv;charset=utf-8;' }), `${baseName}.csv`);
      toast.success('CSV exported');
    } catch {
      toast.error('Failed to export CSV');
    } finally {
      setExporting('');
    }
  };

  const exportExcel = async () => {
    setExporting('xlsx');
    try {
      const XLSX = await import('xlsx');
      const aoa = [columns.map((c) => c.label), ...rows.map((r) => columns.map((c) => r[c.key] ?? ''))];
      const ws = XLSX.utils.aoa_to_sheet(aoa);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, typeLabel.slice(0, 31).replace(/[\\/?*[\]:]/g, ' '));
      XLSX.writeFile(wb, `${baseName}.xlsx`);
      toast.success('Excel file exported');
    } catch {
      toast.error('Failed to export Excel');
    } finally {
      setExporting('');
    }
  };

  const exportPdf = async () => {
    setExporting('pdf');
    try {
      const { jsPDF } = await import('jspdf');
      const autoTable = (await import('jspdf-autotable')).default;
      const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
      doc.setFontSize(14);
      doc.text(PDF_TITLE, 40, 40);
      doc.setFontSize(11);
      doc.text(`${typeLabel} Report`, 40, 60);
      doc.setFontSize(9);
      doc.text(`Period: ${rangeText}   |   Generated: ${new Date().toLocaleString()}   |   Records: ${rows.length}`, 40, 76);
      autoTable(doc, {
        startY: 90,
        head: [columns.map((c) => c.label)],
        body: rows.map((r) => columns.map((c) => String(r[c.key] ?? ''))),
        styles: { fontSize: 8, cellPadding: 4, overflow: 'linebreak' },
        headStyles: { fillColor: [30, 64, 175] },
      });
      doc.save(`${baseName}.pdf`);
      toast.success('PDF exported');
    } catch {
      toast.error('Failed to export PDF');
    } finally {
      setExporting('');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
        <p className="text-sm text-gray-500">Generate and export reports from live council data.</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-4 flex flex-wrap items-end gap-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="report-type" className="text-xs font-medium text-gray-600">Report type</label>
          <select
            id="report-type"
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="h-9 rounded-md border border-gray-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          >
            {REPORT_TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="report-from" className="text-xs font-medium text-gray-600">From</label>
          <input
            id="report-from"
            type="date"
            value={from}
            max={to || undefined}
            onChange={(e) => setFrom(e.target.value)}
            className="h-9 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="report-to" className="text-xs font-medium text-gray-600">To</label>
          <input
            id="report-to"
            type="date"
            value={to}
            min={from || undefined}
            onChange={(e) => setTo(e.target.value)}
            className="h-9 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        {(from || to) && (
          <Button variant="outline" onClick={() => { setFrom(''); setTo(''); }}>Clear dates</Button>
        )}
        <Button variant="outline" onClick={loadReport} disabled={loading} className="flex items-center gap-2">
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </Button>
        <div className="flex flex-wrap gap-2 ml-auto">
          <Button variant="outline" onClick={exportCsv} disabled={!canExport || !!exporting} className="flex items-center gap-2">
            <FileText className="w-4 h-4" /> CSV
          </Button>
          <Button variant="outline" onClick={exportExcel} disabled={!canExport || !!exporting} className="flex items-center gap-2">
            {exporting === 'xlsx' ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileSpreadsheet className="w-4 h-4" />} Excel
          </Button>
          <Button onClick={exportPdf} disabled={!canExport || !!exporting} className="flex items-center gap-2">
            {exporting === 'pdf' ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileDown className="w-4 h-4" />} PDF
          </Button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-sm font-semibold text-gray-900">{typeLabel} — {rangeText}</h2>
          {!loading && !loadError && <span className="text-xs text-gray-500">{rows.length} record{rows.length === 1 ? '' : 's'}</span>}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16 text-gray-500 gap-2">
            <Loader2 className="w-5 h-5 animate-spin" /> Loading report...
          </div>
        ) : loadError ? (
          <div className="py-16 text-center text-sm text-red-600">{loadError}</div>
        ) : rows.length === 0 ? (
          <div className="py-16 text-center text-sm text-gray-500">
            No records found for this report{from || to ? ' in the selected date range' : ''}.
          </div>
        ) : (
          <div className="overflow-x-auto max-h-[60vh]">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-xs uppercase text-gray-600 sticky top-0">
                <tr>
                  {columns.map((c) => (
                    <th key={c.key} className="px-4 py-3 font-medium whitespace-nowrap">{c.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {rows.map((r, i) => (
                  <tr key={i} className="hover:bg-gray-50">
                    {columns.map((c) => (
                      <td key={c.key} className="px-4 py-2 text-gray-700 max-w-xs truncate" title={String(r[c.key] ?? '')}>
                        {c.key === 'amount' || c.key === 'budget'
                          ? Number(r[c.key] || 0).toLocaleString('en-PH', { style: 'currency', currency: 'PHP' })
                          : String(r[c.key] ?? '')}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
