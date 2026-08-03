import Link from 'next/link';
import { Target, ArrowLeft, Calendar, Users, DollarSign, CheckCircle2, Clock, FileText, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const metadata = {
  title: 'Project Details | SERENA',
  description: 'Detailed view of a CEC Student Council project',
};

export default function ProjectDetailsPage({ params }) {
  // Mock data fetching based on slug
  const isCompleted = params.slug === 'faculty-evaluation-system';
  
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
                ) : (
                  <span className="badge badge-info px-3 py-1 flex items-center gap-1"><Clock className="w-4 h-4" /> Ongoing</span>
                )}
                <span className="badge bg-blue-50 text-primary">Academic Affairs</span>
              </div>
              <h1 className="font-heading text-4xl font-bold mb-4">CEC Hackathon 2026</h1>
              <p className="text-gray-600 max-w-3xl text-lg">
                An annual 24-hour hackathon for IT and CpE students aimed at promoting collaborative coding skills, problem-solving, and innovation within the college.
              </p>
            </div>
            
            <div className="bg-gray-50 p-4 rounded-xl border border-border min-w-[250px]">
              <div className="text-sm font-medium text-gray-500 mb-1">Overall Progress</div>
              <div className="flex items-end justify-between mb-2">
                <span className="text-3xl font-bold text-gray-900">{isCompleted ? '100%' : '45%'}</span>
              </div>
              <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                <div 
                  className={`h-full ${isCompleted ? 'bg-success' : 'bg-primary'}`} 
                  style={{ width: isCompleted ? '100%' : '45%' }} 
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
              <ul className="list-disc pl-5 space-y-3 text-gray-700">
                <li>Foster a culture of innovation among CEC students.</li>
                <li>Provide a platform for practical application of programming concepts.</li>
                <li>Encourage cross-year collaboration between freshmen and seniors.</li>
              </ul>
            </section>

            <section className="card p-8">
              <h2 className="font-heading text-2xl font-bold mb-6">Project Milestones</h2>
              <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
                {[
                  { title: 'Project Proposal Approved', date: 'Aug 15, 2026', status: 'completed' },
                  { title: 'Participant Registration Open', date: 'Sep 10, 2026', status: 'completed' },
                  { title: 'Hackathon Event Proper', date: 'Oct 24, 2026', status: 'ongoing' },
                  { title: 'Liquidation and Final Report', date: 'Nov 05, 2026', status: 'pending' },
                ].map((milestone, i) => (
                  <div key={i} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-white bg-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                      {milestone.status === 'completed' ? (
                        <CheckCircle2 className="w-5 h-5 text-success" />
                      ) : milestone.status === 'ongoing' ? (
                        <div className="w-3 h-3 bg-primary rounded-full animate-pulse" />
                      ) : (
                        <div className="w-3 h-3 bg-gray-300 rounded-full" />
                      )}
                    </div>
                    <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl border border-border bg-white shadow-sm">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="font-bold text-gray-900">{milestone.title}</h4>
                      </div>
                      <time className="text-sm font-medium text-gray-500">{milestone.date}</time>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="card p-8">
              <h2 className="font-heading text-2xl font-bold mb-6 flex items-center gap-2">
                <ImageIcon className="w-6 h-6 text-primary" /> Project Gallery
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="bg-gray-100 aspect-video rounded-lg flex items-center justify-center text-gray-400">Photo 1</div>
                <div className="bg-gray-100 aspect-video rounded-lg flex items-center justify-center text-gray-400">Photo 2</div>
                <div className="bg-gray-100 aspect-video rounded-lg flex items-center justify-center text-gray-400">Photo 3</div>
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
                    <div className="font-medium text-gray-900">Juan Dela Cruz</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <div className="text-sm font-medium text-gray-500">Timeline</div>
                    <div className="font-medium text-gray-900">Oct 1 - Nov 15, 2026</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <DollarSign className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <div className="text-sm font-medium text-gray-500">Allocated Budget</div>
                    <div className="font-medium text-gray-900">₱50,000.00</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="card p-6">
              <h3 className="font-heading font-bold text-lg mb-4 border-b border-border pb-4">Supporting Documents</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 border border-border hover:border-primary transition-colors cursor-pointer group">
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-primary" />
                    <span className="text-sm font-medium">Project Proposal</span>
                  </div>
                  <span className="text-xs text-gray-500 group-hover:text-primary">PDF</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 border border-border hover:border-primary transition-colors cursor-pointer group">
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-primary" />
                    <span className="text-sm font-medium">Approved Budget Line</span>
                  </div>
                  <span className="text-xs text-gray-500 group-hover:text-primary">PDF</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
