import { FileText, Search, Filter, Folder, Download, Clock, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export const metadata = {
  title: 'Document Center | SERENA',
  description: 'Public document repository of the CEC Student Council',
};

const dummyDocs = [
  {
    title: 'Student Handbook Addendum 2026',
    category: 'Guidelines',
    size: '3.4 MB',
    date: 'Oct 20, 2026',
    downloads: 145,
    isPopular: true
  },
  {
    title: 'Constitutional By-Laws',
    category: 'Policy',
    size: '5.1 MB',
    date: 'Aug 1, 2026',
    downloads: 502,
    isPopular: true
  },
  {
    title: 'Official Request Form - Event Venue',
    category: 'Forms',
    size: '150 KB',
    date: 'Sep 10, 2026',
    downloads: 89,
    isPopular: false
  },
  {
    title: 'General Assembly Presentation',
    category: 'Presentations',
    size: '12 MB',
    date: 'Sep 05, 2026',
    downloads: 45,
    isPopular: false
  }
];

export default function DocumentCenterPage() {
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
          
          {/* Sidebar / Filters */}
          <div className="space-y-6">
            <div className="card p-6">
              <h3 className="font-heading font-bold text-lg mb-4 border-b border-border pb-4">Categories</h3>
              <div className="space-y-2">
                {['All Documents', 'Guidelines', 'Policy', 'Forms', 'Presentations', 'Archived'].map((cat, i) => (
                  <button key={cat} className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${i === 0 ? 'bg-blue-50 text-primary' : 'text-gray-600 hover:bg-gray-50 hover:text-primary'}`}>
                    {cat}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="card p-6 bg-gradient-to-br from-primary to-primary-dark text-white">
              <h3 className="font-heading font-bold text-lg mb-2">Need a specific record?</h3>
              <p className="text-blue-100 text-sm mb-4">If you cannot find a document in the public archive, you may request it through our freedom of information portal.</p>
              <Button size="sm" className="w-full bg-white text-primary hover:bg-blue-50">Request Document</Button>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white p-4 rounded-xl border border-border shadow-sm">
              <div className="relative w-full">
                <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input 
                  type="text" 
                  placeholder="Search documents by title, keyword, or tag..." 
                  className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
              <Button variant="outline" className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
                <Filter className="w-4 h-4" /> Sort By: Newest
              </Button>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {dummyDocs.map((doc, i) => (
                <div key={i} className="card p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:border-primary transition-colors group">
                  <div className="flex items-start gap-4 flex-1 w-full">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${doc.isPopular ? 'bg-amber-50 text-amber-500' : 'bg-gray-100 text-gray-500'} group-hover:bg-primary group-hover:text-white transition-colors`}>
                      {doc.isPopular ? <Star className="w-6 h-6 fill-current" /> : <FileText className="w-6 h-6" />}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-bold text-lg text-gray-900 group-hover:text-primary transition-colors">{doc.title}</h4>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-500">
                        <span className="badge badge-info">{doc.category}</span>
                        <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> Updated {doc.date}</span>
                        <span>{doc.size}</span>
                        <span>{doc.downloads} downloads</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 w-full sm:w-auto mt-2 sm:mt-0">
                    <Button variant="outline" size="sm" className="w-full sm:w-auto text-gray-600 group-hover:text-primary group-hover:border-primary">Preview</Button>
                    <Button size="sm" className="w-full sm:w-auto bg-white text-primary border border-primary hover:bg-primary hover:text-white">
                      <Download className="w-4 h-4 mr-2" /> Download
                    </Button>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="text-center pt-8">
              <Button variant="ghost">Load More Documents</Button>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}
