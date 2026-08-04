import { FileText, Search, Filter, Calendar, Download, Scale } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { createClient } from '../../lib/supabase/server';
import { DocumentPreview } from '../../components/DocumentPreview';

export const metadata = {
  title: 'Resolutions | SERENA',
  description: 'Official resolutions enacted by the CEC Student Council',
};

export default async function ResolutionsPage({ searchParams }) {
  const query = searchParams?.q || '';
  const supabase = await createClient();
  
  let dbQuery = supabase
    .from('documents')
    .select('*, document_categories!inner(name), committees(name), media(url)')
    .eq('document_categories.name', 'Resolutions')
    .eq('is_published', true)
    .is('deleted_at', null)
    .order('created_at', { ascending: false });

  if (query) {
    dbQuery = dbQuery.ilike('title', `%${query}%`);
  }

  const { data: resolutions } = await dbQuery;

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="bg-white border-b border-border py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 text-primary font-semibold mb-4">
            <Scale className="w-5 h-5" />
            <span>Legislation & Policies</span>
          </div>
          <h1 className="font-heading text-4xl font-bold mb-4">Council Resolutions</h1>
          <p className="text-gray-600 max-w-2xl text-lg">
            A searchable archive of all official resolutions, policies, and acts enacted by the Student Council.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Search */}
        <form className="flex flex-col md:flex-row justify-between items-center gap-4 mb-10 bg-white p-4 rounded-xl border border-border shadow-sm">
          <div className="relative w-full md:w-96">
            <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              name="q"
              defaultValue={query}
              placeholder="Search by resolution title or keyword..." 
              className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          <div className="flex gap-2 w-full md:w-auto">
            <Button type="submit" className="w-full md:w-auto bg-primary text-white">Search</Button>
          </div>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {!resolutions?.length ? (
            <div className="col-span-full text-center py-12 text-gray-500">No resolutions found.</div>
          ) : (
            resolutions.map((res) => (
              <div key={res.id} className="card p-6 hover:border-primary transition-colors flex flex-col group">
                <div className="flex justify-between items-start mb-4">
                  <span className="badge bg-gray-100 text-gray-800 font-mono text-xs font-bold">RES</span>
                  <span className="badge badge-success">Enacted</span>
                </div>
                <h3 className="font-bold text-lg mb-4 flex-1 group-hover:text-primary transition-colors line-clamp-3">
                  {res.title}
                </h3>
                <div className="space-y-2 mb-6">
                  {res.committees?.name && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <FileText className="w-4 h-4" /> <span>{res.committees.name}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Calendar className="w-4 h-4" /> <span>Passed on {new Date(res.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
                {res.media?.url ? (
                  <DocumentPreview url={res.media.url} name={res.title} type="application/pdf" />
                ) : (
                  <Button variant="outline" disabled className="w-full">No Document Available</Button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
