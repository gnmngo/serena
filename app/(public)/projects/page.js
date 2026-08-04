import Link from 'next/link';
import { Target, Search, Filter, Calendar, Users, CheckCircle2, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { createClient } from '../../lib/supabase/server';

export const metadata = {
  title: 'Projects | SERENA',
  description: 'Ongoing and Completed Projects of the CEC Student Council',
};

export default async function ProjectsPage({ searchParams }) {
  const query = searchParams?.q || '';
  const supabase = await createClient();
  
  let dbQuery = supabase
    .from('projects')
    .select('*, committees(name)')
    .eq('is_published', true)
    .is('deleted_at', null)
    .order('created_at', { ascending: false });

  if (query) {
    dbQuery = dbQuery.ilike('title', `%${query}%`);
  }

  const { data: projects } = await dbQuery;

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
        {/* Search */}
        <form className="flex flex-col md:flex-row justify-between items-center gap-4 mb-10 bg-white p-4 rounded-xl border border-border shadow-sm">
          <div className="relative w-full md:w-96">
            <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              name="q"
              defaultValue={query}
              placeholder="Search projects..." 
              className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          <div className="flex gap-2 w-full md:w-auto">
            <Button type="submit" className="w-full md:w-auto bg-primary text-white">Search</Button>
          </div>
        </form>

        {/* Project Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {!projects?.length ? (
            <div className="col-span-full text-center py-12 text-gray-500">No projects found.</div>
          ) : (
            projects.map((project) => (
              <Link key={project.id} href={`/projects/${project.id}`} className="card overflow-hidden group hover:border-primary transition-all duration-300 flex flex-col">
                <div className="h-48 bg-blue-50 flex items-center justify-center relative">
                  <div className="absolute top-4 right-4">
                    {project.status === 'completed' ? (
                      <span className="badge badge-success flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Completed</span>
                    ) : project.status === 'ongoing' ? (
                      <span className="badge badge-info flex items-center gap-1"><Clock className="w-3 h-3" /> Ongoing</span>
                    ) : (
                      <span className="badge badge-warning flex items-center gap-1"><Clock className="w-3 h-3" /> Planned</span>
                    )}
                  </div>
                  {project.image_url ? (
                    <img src={project.image_url} alt={project.title} className="w-full h-full object-cover" />
                  ) : (
                    <Target className="w-16 h-16 text-primary/20" />
                  )}
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <h3 className="font-bold text-xl mb-2 group-hover:text-primary transition-colors line-clamp-2">{project.title}</h3>
                  <div className="flex flex-col gap-2 text-sm text-gray-600 mb-6">
                    {project.committees?.name && <span className="flex items-center gap-2"><Users className="w-4 h-4 text-gray-400" /> {project.committees.name}</span>}
                    <span className="flex items-center gap-2"><Calendar className="w-4 h-4 text-gray-400" /> {project.start_date ? new Date(project.start_date).toLocaleDateString() : 'TBA'}</span>
                  </div>
                  
                  <div className="space-y-2 mt-auto">
                    <div className="flex justify-between text-sm font-medium">
                      <span>Progress</span>
                      <span>{project.completion_percentage || 0}%</span>
                    </div>
                    <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-1000 ${(project.completion_percentage || 0) === 100 ? 'bg-emerald-500' : 'bg-primary'}`} 
                        style={{ width: `${project.completion_percentage || 0}%` }} 
                      />
                    </div>
                  </div>
                  
                  <div className="mt-6 pt-4 border-t border-border flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-500">Allocated Budget</span>
                    <span className="font-bold text-gray-900">₱{(project.budget || 0).toLocaleString()}</span>
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
