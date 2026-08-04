import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Target, ArrowLeft, Calendar, Users, DollarSign, CheckCircle2, Clock, FileText, Image as ImageIcon } from 'lucide-react';
import { createClient } from '../../../lib/supabase/server';
import { DocumentPreview } from '../../../components/DocumentPreview';

export const metadata = {
  title: 'Project Details | SERENA',
  description: 'Detailed view of a CEC Student Council project',
};

export default async function ProjectDetailsPage({ params }) {
  const { id } = await params;
  const supabase = await createClient();
  
  const { data: project } = await supabase
    .from('projects')
    .select('*, committees(name), officers(name)')
    .eq('id', id)
    .single();

  if (!project) return notFound();

  const isCompleted = project.status === 'completed';
  const progress = project.completion_percentage || 0;

  // Fetch Milestones
  const { data: milestones } = await supabase
    .from('project_milestones')
    .select('*')
    .eq('project_id', id)
    .order('due_date', { ascending: true });

  // Fetch linked documents
  const { data: documents } = await supabase
    .from('documents')
    .select('*, media(url)')
    .ilike('title', `%${project.title}%`);

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Hero Section */}
      <div className="bg-white border-b border-border py-12">
        <div className="container mx-auto px-4">
          <Link href="/projects" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-primary mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Projects
          </Link>
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-6">
            <div>
              <div className="flex items-center gap-3 mb-4">
                {isCompleted ? (
                  <span className="badge badge-success px-3 py-1 flex items-center gap-1"><CheckCircle2 className="w-4 h-4" /> Completed</span>
                ) : project.status === 'ongoing' ? (
                  <span className="badge badge-info px-3 py-1 flex items-center gap-1"><Clock className="w-4 h-4" /> Ongoing</span>
                ) : (
                  <span className="badge badge-warning px-3 py-1 flex items-center gap-1"><Clock className="w-4 h-4" /> Planned</span>
                )}
                {project.committees?.name && (
                  <span className="badge bg-blue-50 text-primary">{project.committees.name}</span>
                )}
              </div>
              <h1 className="font-heading text-4xl font-bold mb-4">{project.title}</h1>
              <div className="text-gray-600 max-w-3xl text-lg" dangerouslySetInnerHTML={{ __html: project.description }} />
            </div>
            
            <div className="bg-gray-50 p-4 rounded-xl border border-border min-w-[250px]">
              <div className="text-sm font-medium text-gray-500 mb-1">Overall Progress</div>
              <div className="flex items-end justify-between mb-2">
                <span className="text-3xl font-bold text-gray-900">{progress}%</span>
              </div>
              <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                <div 
                  className={`h-full ${isCompleted ? 'bg-emerald-500' : 'bg-primary'}`} 
                  style={{ width: `${progress}%` }} 
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            <section className="card p-8">
              <h2 className="font-heading text-2xl font-bold mb-6 flex items-center gap-2">
                <Target className="w-6 h-6 text-primary" /> Objectives
              </h2>
              <div className="text-gray-700 space-y-3" dangerouslySetInnerHTML={{ __html: project.objectives || 'No specific objectives provided.' }} />
            </section>

            <section className="card p-8">
              <h2 className="font-heading text-2xl font-bold mb-6">Project Milestones</h2>
              <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
                {!milestones?.length ? (
                  <div className="text-center py-4 text-gray-500 relative z-10 bg-white">No milestones defined yet.</div>
                ) : (
                  milestones.map((milestone, i) => (
                    <div key={milestone.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                      <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-white bg-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                        {milestone.status === 'completed' ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                        ) : milestone.status === 'in_progress' ? (
                          <div className="w-3 h-3 bg-primary rounded-full animate-pulse" />
                        ) : (
                          <div className="w-3 h-3 bg-gray-300 rounded-full" />
                        )}
                      </div>
                      <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl border border-border bg-white shadow-sm">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="font-bold text-gray-900">{milestone.title}</h4>
                        </div>
                        <time className="text-sm font-medium text-gray-500">{milestone.due_date ? new Date(milestone.due_date).toLocaleDateString() : 'No date'}</time>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="card p-6">
              <h3 className="font-heading font-bold text-lg mb-4 border-b border-border pb-4">Key Details</h3>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Users className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <div className="text-sm font-medium text-gray-500">Lead Officer</div>
                    <div className="font-medium text-gray-900">{project.officers?.name || 'TBA'}</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <div className="text-sm font-medium text-gray-500">Timeline</div>
                    <div className="font-medium text-gray-900">
                      {project.start_date ? new Date(project.start_date).toLocaleDateString() : 'TBA'} - {project.end_date ? new Date(project.end_date).toLocaleDateString() : 'TBA'}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <DollarSign className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <div className="text-sm font-medium text-gray-500">Allocated Budget</div>
                    <div className="font-medium text-gray-900">₱{(project.budget || 0).toLocaleString()}</div>
                  </div>
                </div>
              </div>
            </div>

            {documents?.length > 0 && (
              <div className="card p-6">
                <h3 className="font-heading font-bold text-lg mb-4 border-b border-border pb-4">Supporting Documents</h3>
                <div className="space-y-3">
                  {documents.map(doc => (
                    doc.media?.url ? (
                      <div key={doc.id} className="w-full">
                        <DocumentPreview url={doc.media.url} name={doc.title} type="application/pdf" />
                      </div>
                    ) : null
                  ))}
                </div>
              </div>
            )}
            
          </div>

        </div>
      </div>
    </div>
  );
}
