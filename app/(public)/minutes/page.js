import { Users, Search, Filter, Calendar, FileText, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const metadata = {
  title: 'Meeting Minutes | SERENA',
  description: 'Official meeting minutes of the CEC Student Council',
};

const dummyMinutes = [
  {
    id: 1,
    title: '1st Regular Executive Meeting',
    date: 'Oct 15, 2026',
    committee: 'Executive Committee',
    agendaCount: 4,
    resolutionCount: 2,
    size: '1.2 MB'
  },
  {
    id: 2,
    title: 'Joint Committee Session on Academics',
    date: 'Sep 28, 2026',
    committee: 'Academic Affairs',
    agendaCount: 3,
    resolutionCount: 1,
    size: '2.5 MB'
  },
  {
    id: 3,
    title: 'Emergency Budget Realignment Meeting',
    date: 'Aug 10, 2026',
    committee: 'Finance Committee',
    agendaCount: 1,
    resolutionCount: 1,
    size: '800 KB'
  }
];

export default function MinutesPage() {
  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="bg-white border-b border-border py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 text-primary font-semibold mb-4">
            <Users className="w-5 h-5" />
            <span>Official Records</span>
          </div>
          <h1 className="font-heading text-4xl font-bold mb-4">Meeting Minutes</h1>
          <p className="text-gray-600 max-w-2xl text-lg">
            Review the official minutes, agendas, and attendance records of all Student Council meetings to ensure open governance.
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
              placeholder="Search minutes by keyword or date..." 
              className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          <div className="flex gap-2 w-full md:w-auto">
            <Button variant="outline" className="flex items-center gap-2 w-full md:w-auto">
              <Filter className="w-4 h-4" /> All Committees
            </Button>
            <Button variant="outline" className="flex items-center gap-2 w-full md:w-auto">
              <Calendar className="w-4 h-4" /> A.Y. 2026-2027
            </Button>
          </div>
        </div>

        <div className="space-y-6 max-w-5xl mx-auto">
          {dummyMinutes.map((minute) => (
            <div key={minute.id} className="card p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 hover:border-primary transition-colors group">
              <div className="flex items-start gap-4 flex-1">
                <div className="w-12 h-12 bg-blue-50 text-primary rounded-xl flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:text-white transition-colors">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-xl mb-2 group-hover:text-primary transition-colors">{minute.title}</h3>
                  <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-gray-600">
                    <span className="flex items-center gap-1 font-medium text-primary bg-blue-50 px-2 py-0.5 rounded"><Users className="w-4 h-4" /> {minute.committee}</span>
                    <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {minute.date}</span>
                    <span className="flex items-center gap-1">• {minute.agendaCount} Agenda Items</span>
                    <span className="flex items-center gap-1">• {minute.resolutionCount} Resolutions Passed</span>
                  </div>
                </div>
              </div>
              <div className="flex flex-col md:items-end w-full md:w-auto gap-3">
                <Button className="w-full md:w-auto flex items-center gap-2 bg-white text-primary border border-primary hover:bg-primary hover:text-white">
                  <Download className="w-4 h-4" /> Download PDF ({minute.size})
                </Button>
                <Button variant="ghost" className="w-full md:w-auto text-gray-500 hover:text-primary">
                  View Attachments
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
