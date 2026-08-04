import { Database, Download, Search, FileJson, Table as TableIcon, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const metadata = {
  title: 'Open Data Portal | SERENA',
  description: 'Download raw datasets of the CEC Student Council operations',
};

const datasets = [
  {
    title: 'Consolidated Financial Budget A.Y. 2026-2027',
    description: 'Raw data of the approved budget allocation across all student council committees and initiatives.',
    category: 'Budget Data',
    updated: 'Aug 10, 2026',
    formats: ['CSV', 'Excel', 'PDF']
  },
  {
    title: 'Project Liquidation Records (1st Sem)',
    description: 'Detailed list of all expenses, receipts, and liquidated amounts for every project in the first semester.',
    category: 'Financial Data',
    updated: 'Oct 28, 2026',
    formats: ['CSV', 'Excel', 'JSON']
  },
  {
    title: 'Student Feedback Statistics Q3 2026',
    description: 'Aggregated, anonymized data regarding the feedback and suggestions submitted by the student body.',
    category: 'Statistics',
    updated: 'Oct 01, 2026',
    formats: ['CSV', 'JSON']
  },
  {
    title: 'Council Meeting Attendance Log',
    description: 'Attendance records of all elected officers for every scheduled executive and general meeting.',
    category: 'Meeting Records',
    updated: 'Oct 15, 2026',
    formats: ['CSV', 'Excel']
  }
];

export default function OpenDataPortalPage() {
  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="bg-white border-b border-border py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 text-primary font-semibold mb-4">
            <Database className="w-5 h-5" />
            <span>Developer & Research Resources</span>
          </div>
          <h1 className="font-heading text-4xl font-bold mb-4">Open Data Portal</h1>
          <p className="text-gray-600 max-w-2xl text-lg">
            Access raw, machine-readable datasets of the student council&apos;s operations. Free to download, analyze, and verify.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-6 mb-10 flex flex-col sm:flex-row gap-6 items-center text-center sm:text-left">
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center text-primary shadow-sm shrink-0">
              <TableIcon className="w-8 h-8" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-xl text-primary mb-2">Build with our Data</h3>
              <p className="text-blue-900 text-sm">
                As part of our commitment to total transparency, we provide our raw operational data in CSV, Excel, and JSON formats. This data is updated in real-time alongside the dashboard.
              </p>
            </div>
          </div>

          <div className="relative w-full mb-8">
            <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search datasets..." 
              className="w-full pl-10 pr-4 py-3 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 text-lg shadow-sm"
            />
          </div>

          <div className="space-y-6">
            {datasets.map((data, i) => (
              <div key={i} className="card p-6 md:p-8 hover:border-primary transition-colors group">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-bold text-xl text-gray-900 group-hover:text-primary transition-colors">{data.title}</h3>
                      <span className="badge badge-info">{data.category}</span>
                    </div>
                    <p className="text-gray-600 text-sm mb-4">{data.description}</p>
                    <div className="text-xs text-gray-500 font-medium">Last updated: {data.updated}</div>
                  </div>
                  
                  <div className="flex flex-wrap gap-2 md:flex-col md:w-32 shrink-0">
                    <div className="text-xs font-bold text-gray-400 uppercase tracking-wider md:mb-1 w-full">Downloads</div>
                    {data.formats.includes('CSV') && (
                      <Button size="sm" variant="outline" className="w-full justify-start text-gray-600 hover:text-primary hover:border-primary">
                        <TableIcon className="w-4 h-4 mr-2" /> CSV
                      </Button>
                    )}
                    {data.formats.includes('Excel') && (
                      <Button size="sm" variant="outline" className="w-full justify-start text-gray-600 hover:text-primary hover:border-primary">
                        <FileText className="w-4 h-4 mr-2" /> Excel
                      </Button>
                    )}
                    {data.formats.includes('JSON') && (
                      <Button size="sm" variant="outline" className="w-full justify-start text-gray-600 hover:text-primary hover:border-primary">
                        <FileJson className="w-4 h-4 mr-2" /> JSON
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
}
