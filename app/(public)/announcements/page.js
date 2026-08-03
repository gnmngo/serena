import Link from 'next/link';
import { Megaphone, Search, Filter, Pin, Calendar, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const metadata = {
  title: 'Announcements | SERENA',
  description: 'Official announcements from the CEC Student Council',
};

const dummyAnnouncements = [
  {
    id: 1,
    title: 'Welcome to the CEC Transparency Portal',
    content: 'We are proud to launch the official digital governance portal. This platform ensures every student has access to our financial records and project updates.',
    category: 'General',
    isPinned: true,
    date: 'Oct 25, 2026',
    author: 'Executive Committee'
  },
  {
    id: 2,
    title: 'Call for Academic Scholars 2026',
    content: 'The college is now accepting applications for the 2026 academic scholarship grants. Submit your requirements before the deadline.',
    category: 'Academics',
    isPinned: false,
    date: 'Oct 23, 2026',
    author: 'Academic Affairs'
  },
  {
    id: 3,
    title: 'Intramurals Schedule Update',
    content: 'Please be advised that the basketball elimination rounds have been rescheduled due to weather conditions.',
    category: 'Sports',
    isPinned: false,
    date: 'Oct 20, 2026',
    author: 'Sports & Recreation'
  }
];

export default function AnnouncementsPage() {
  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="bg-white border-b border-border py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 text-primary font-semibold mb-4">
            <Megaphone className="w-5 h-5" />
            <span>Updates & News</span>
          </div>
          <h1 className="font-heading text-4xl font-bold mb-4">Official Announcements</h1>
          <p className="text-gray-600 max-w-2xl text-lg">
            Stay informed with the latest news, deadlines, and updates from the CEC Student Council.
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
              placeholder="Search announcements..." 
              className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          <div className="flex flex-wrap gap-2 w-full md:w-auto">
            <Button variant="outline" size="sm" className="bg-primary text-white hover:bg-primary hover:text-white border-primary">All Updates</Button>
            <Button variant="outline" size="sm">General</Button>
            <Button variant="outline" size="sm">Academics</Button>
            <Button variant="outline" size="sm">Sports</Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 max-w-4xl mx-auto">
          {dummyAnnouncements.map((post) => (
            <div key={post.id} className={`card p-6 md:p-8 relative overflow-hidden group hover:border-primary transition-colors ${post.isPinned ? 'border-primary/50 bg-blue-50/30' : ''}`}>
              {post.isPinned && (
                <div className="absolute top-0 right-0 bg-primary text-white text-xs font-bold px-3 py-1 rounded-bl-lg flex items-center gap-1 shadow-sm">
                  <Pin className="w-3 h-3" /> Pinned
                </div>
              )}
              
              <div className="flex flex-wrap gap-3 mb-4">
                <span className="badge bg-blue-100 text-primary">{post.category}</span>
                <span className="text-sm font-medium text-gray-500 flex items-center gap-1">
                  <Calendar className="w-4 h-4" /> {post.date}
                </span>
              </div>
              
              <h2 className="font-heading text-2xl font-bold mb-3 group-hover:text-primary transition-colors">{post.title}</h2>
              <p className="text-gray-700 leading-relaxed mb-6">{post.content}</p>
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-border">
                <div className="text-sm text-gray-500">
                  Posted by <span className="font-semibold text-gray-900">{post.author}</span>
                </div>
                <Button variant="ghost" className="text-primary hover:bg-blue-50 sm:w-auto w-full justify-between sm:justify-center">
                  Read Full Details <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-12 text-center">
          <Button variant="outline">Load More Announcements</Button>
        </div>
      </div>
    </div>
  );
}