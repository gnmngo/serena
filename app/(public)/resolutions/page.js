import { FileText, Search, Filter, Calendar, Download, Scale } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const metadata = {
  title: 'Resolutions | SERENA',
  description: 'Official resolutions enacted by the CEC Student Council',
};

const dummyResolutions = [
  {
    id: 1,
    no: 'RES-2026-012',
    title: 'Resolution to Realign the Budget for Student Welfare Fund',
    date: 'Oct 20, 2026',
    committee: 'Finance Committee',
    status: 'Enacted',
    size: '800 KB'
  },
  {
    id: 2,
    no: 'RES-2026-011',
    title: 'Resolution Establishing Guidelines for the Digital Evaluation System',
    date: 'Sep 15, 2026',
    committee: 'Academic Affairs',
    status: 'Enacted',
    size: '1.5 MB'
  },
  {
    id: 3,
    no: 'RES-2026-010',
    title: 'Resolution Recognizing the New Student Organizations for A.Y. 2026-2027',
    date: 'Aug 25, 2026',
    committee: 'Executive Committee',
    status: 'Enacted',
    size: '2.1 MB'
  }
];

export default function ResolutionsPage() {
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
        {/* Search and Filters */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-10 bg-white p-4 rounded-xl border border-border shadow-sm">
          <div className="relative w-full md:w-96">
            <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search by resolution number or keyword..." 
              className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          <div className="flex gap-2 w-full md:w-auto">
            <Button variant="outline" className="flex items-center gap-2 w-full md:w-auto">
              <Filter className="w-4 h-4" /> Category
            </Button>
            <Button variant="outline" className="flex items-center gap-2 w-full md:w-auto">
              <Calendar className="w-4 h-4" /> Year
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {dummyResolutions.map((res) => (
            <div key={res.id} className="card p-6 hover:border-primary transition-colors flex flex-col group">
              <div className="flex justify-between items-start mb-4">
                <span className="badge bg-gray-100 text-gray-800 font-mono text-xs font-bold">{res.no}</span>
                <span className="badge badge-success">{res.status}</span>
              </div>
              <h3 className="font-bold text-lg mb-4 flex-1 group-hover:text-primary transition-colors line-clamp-3">
                {res.title}
              </h3>
              <div className="space-y-2 mb-6">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <FileText className="w-4 h-4" /> <span>{res.committee}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Calendar className="w-4 h-4" /> <span>Passed on {res.date}</span>
                </div>
              </div>
              <Button className="w-full bg-white text-primary border border-primary hover:bg-primary hover:text-white transition-colors group-hover:bg-primary group-hover:text-white">
                <Download className="w-4 h-4 mr-2" /> Download Document
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
