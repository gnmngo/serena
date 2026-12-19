import Link from 'next/link';
import { FileText, Search, Filter, Folder, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { createClient } from '../../lib/supabase/server';
import { DocumentPreview } from '../../components/DocumentPreview';

export const metadata = {
  title: 'Document Center | IRAYA',
  description: 'Public document repository of the CEC Student Council',
};

export const dynamic = 'force-dynamic';

export default async function DocumentCenterPage({ searchParams }) {
  const params = await searchParams;
  const query = params?.q || '';
  const category = params?.category || '';

  const supabase = await createClient();

  let dbQuery = supabase
    .from('documents')
    .select('*, document_categories(name), media(file_url, file_size)')
    .eq('is_published', true)
    .is('deleted_at', null)
    .order('created_at', { ascending: false });

  if (query) {
    dbQuery = dbQuery.ilike('title', `%${query}%`);
  }

  const { data: documents } = await dbQuery;
  const allDocs = (documents || []).map((doc) => ({
    ...doc,
    resolvedCategory: doc.category || doc.document_categories?.name || null,
    resolvedUrl: doc.file_url || doc.media?.file_url || null,
  }));

  const filteredDocs =
    category && category !== 'All Documents'
      ? allDocs.filter((d) => d.resolvedCategory === category)
      : allDocs;

  const { data: catData } = await supabase
    .from('document_categories')
    .select('name')
    .order('name');

  const uniqueCategories = [
    'All Documents',
    ...new Set([
      ...(catData?.map((d) => d.name).filter(Boolean) || []),
      ...allDocs.map((d) => d.resolvedCategory).filter(Boolean),
    ]),
  ];

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="bg-white border-b border-border py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 text-primary font-semibold mb-4">
            <Folder className="w-5 h-5" />
            <span>Resource Library</span>
          </div>
          <h1 className="font-heading text-4xl font-bold mb-4">Document Center</h1>
          <p className="text-gray-600 max-w-2xl text-lg">
            A centralized, searchable repository for all public guidelines, forms, policies, and official council presentations.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="space-y-6">
            <div className="card p-6">
              <h3 className="font-heading font-bold text-lg mb-4 border-b border-border pb-4">Categories</h3>
              <form className="space-y-2">
                {uniqueCategories.map((cat, i) => (
                  <button
                    key={cat}
                    name="category"
                    value={cat}
                    type="submit"
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      category === cat || (!category && i === 0)
                        ? 'bg-blue-50 text-primary'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-primary'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </form>
            </div>

            <div className="card p-6 bg-gradient-to-br from-primary to-primary-dark text-white">
              <h3 className="font-heading font-bold text-lg mb-2">Need a specific record?</h3>
              <p className="text-blue-100 text-sm mb-4">
                If you cannot find a document in the public archive, you may request it through our feedback portal.
              </p>
              <Button asChild size="sm" className="w-full bg-white text-primary hover:bg-blue-50">
                <Link href="/feedback">Request Document</Link>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-3 space-y-6">
            <form className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white p-4 rounded-xl border border-border shadow-sm">
              <div className="relative w-full">
                <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  name="q"
                  defaultValue={query}
                  placeholder="Search documents by title, keyword, or tag..."
                  className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
              <Button type="submit" variant="outline" className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
                <Filter className="w-4 h-4" /> Filter
              </Button>
            </form>

            <div className="grid grid-cols-1 gap-4">
              {!filteredDocs.length ? (
                <div className="text-center py-12 text-gray-500">No documents found.</div>
              ) : (
                filteredDocs.map((doc) => (
                  <div
                    key={doc.id}
                    className="card p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:border-primary transition-colors group"
                  >
                    <div className="flex items-start gap-4 flex-1 w-full">
                      <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 bg-gray-100 text-gray-500 group-hover:bg-primary group-hover:text-white transition-colors">
                        <FileText className="w-6 h-6" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-bold text-lg text-gray-900 group-hover:text-primary transition-colors">
                            {doc.title}
                          </h4>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-500">
                          {doc.resolvedCategory && (
                            <span className="badge badge-info">{doc.resolvedCategory}</span>
                          )}
                          <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" /> Updated{' '}
                            {new Date(doc.updated_at || doc.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 w-full sm:w-auto mt-2 sm:mt-0">
                      {doc.resolvedUrl && (
                        <DocumentPreview url={doc.resolvedUrl} name={doc.title} type="application/pdf" />
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
