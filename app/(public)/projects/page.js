import Link from 'next/link';
import { Target, Search, Filter, Calendar, Users, CheckCircle2, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const metadata = {
  title: 'Projects | SERENA',
  description: 'Ongoing and Completed Projects of the CEC Student Council',
};

const dummyProjects = [
  {
    slug: 'cec-hackathon-2026',
    title: 'CEC Hackathon 2026',
    committee: 'Academic Affairs',
    status: 'Ongoing',
    budget: 50000,
    progress: 45,
    startDate: 'Oct 1, 2026',
    endDate: 'Nov 15, 2026',
    image: 'bg-blue-100',
    tags: ['Academics', 'Competition']
  },
  {
    slug: 'faculty-evaluation-system',
    title: 'Digital Faculty Evaluation',
    committee: 'Executive Committee',
    status: 'Completed',
    budget: 15000,
    progress: 100,
    startDate: 'Aug 15, 2026',
    endDate: 'Sep 30, 2026',
    image: 'bg-emerald-100',
    tags: ['System', 'Digital']
  },
  {
    slug: 'sports-fest-2026',
    title: 'College Sports Fest',
    committee: 'Sports and Recreation',
    status: 'Planned',
    budget: 75000,
    progress: 0,
    startDate: 'Dec 1, 2026',
    endDate: 'Dec 7, 2026',
    image: 'bg-yellow-100',
    tags: ['Sports', 'Event']
  }
];

export default function ProjectsPage() {
  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="bg-white border-b border-border py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 text-primary font-semibold mb-4">
            <Target className="w-5 h-5" />
            <span>Project Tracker</span>
          </div>
          <h1 className="font-heading text-4xl font-bold mb-4">Council Projects</h1>
          <p className="text-gray-600 max-w-2xl text-lg">
            Track the status, budget utilization, and milestones of all Student Council projects in real-time.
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
              placeholder="Search projects..." 
              className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          <div className="flex gap-2 w-full md:w-auto">
            <Button variant="outline" className="flex items-center gap-2 w-full md:w-auto">
              <Filter className="w-4 h-4" /> All Status
            </Button>
            <Button variant="outline" className="flex items-center gap-2 w-full md:w-auto">
              <Users className="w-4 h-4" /> All Committees
            </Button>
          </div>
        </div>

        {/* Project Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {dummyProjects.map((project) => (
            <Link key={project.slug} href={`/projects/${project.slug}`} className="card overflow-hidden group hover:border-primary transition-all duration-300">
              <div className={`h-48 ${project.image} flex items-center justify-center relative`}>
                <div className="absolute top-4 right-4">
                  {project.status === 'Completed' ? (
                    <span className="badge badge-success flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Completed</span>
                  ) : project.status === 'Ongoing' ? (
                    <span className="badge badge-info flex items-center gap-1"><Clock className="w-3 h-3" /> Ongoing</span>
                  ) : (
                    <span className="badge badge-warning">Planned</span>
                  )}
                </div>
              </div>
              <div className="p-6">
                <div className="flex gap-2 mb-3">
                  {project.tags.map(tag => (
                    <span key={tag} className="text-xs font-semibold text-primary bg-blue-50 px-2 py-1 rounded-md">{tag}</span>
                  ))}
                </div>
                <h3 className="font-bold text-xl mb-2 group-hover:text-primary transition-colors">{project.title}</h3>
                <div className="flex flex-col gap-2 text-sm text-gray-600 mb-6">
                  <span className="flex items-center gap-2"><Users className="w-4 h-4 text-gray-400" /> {project.committee}</span>
                  <span className="flex items-center gap-2"><Calendar className="w-4 h-4 text-gray-400" /> {project.startDate} - {project.endDate}</span>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm font-medium">
                    <span>Progress</span>
                    <span>{project.progress}%</span>
                  </div>
                  <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-1000 ${project.progress === 100 ? 'bg-success' : 'bg-primary'}`} 
                      style={{ width: `${project.progress}%` }} 
                    />
                  </div>
                </div>
                
                <div className="mt-6 pt-4 border-t border-border flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-500">Allocated Budget</span>
                  <span className="font-bold text-gray-900">₱{project.budget.toLocaleString()}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
