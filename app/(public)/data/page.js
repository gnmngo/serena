import { Database, Table as TableIcon } from 'lucide-react';
import { createClient } from '../../lib/supabase/server';
import { fetchDatasets } from '../../lib/openData';
import DatasetList from './DatasetList';

export const metadata = {
  title: 'Open Data Portal | IRAYA',
  description: 'Download raw datasets of the CEC Student Council operations',
};

export const dynamic = 'force-dynamic';

export default async function OpenDataPortalPage() {
  const supabase = await createClient();
  const datasets = await fetchDatasets(supabase);

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="bg-white border-b border-border py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 text-primary font-semibold mb-4">
            <Database className="w-5 h-5" />
            <span>Developer &amp; Research Resources</span>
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
                As part of our commitment to total transparency, we provide our raw operational data in CSV, Excel, and JSON formats. These datasets are generated from live records each time you open this page.
              </p>
            </div>
          </div>

          <DatasetList datasets={datasets} />
        </div>
      </div>
    </div>
  );
}
