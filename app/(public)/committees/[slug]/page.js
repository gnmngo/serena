import Link from 'next/link';
import { ArrowLeft, Users, Target, FileText, CheckCircle2, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const metadata = {
  title: 'Committee Details | SERENA',
  description: 'Detailed view of a CEC Student Council committee',
};

export default function CommitteeDetailsPage({ params }) {
  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Hero Section */}
      <div className="bg-primary text-white py-16">
        <div className="container mx-auto px-4">
          <Link href="/committees" className="inline-flex items-center gap-2 text-sm text-blue-200 hover:text-white mb-8 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Committees
          </Link>
          <h1 className="font-heading text-4xl md:text-5xl font-bold mb-4">Academic Affairs</h1>
          <p className="text-blue-100 max-w-3xl text-lg leading-relaxed">
            Focuses on student academic welfare, organizing tutorials, academic competitions, and bridging concerns between students and the faculty.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 -mt-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="card p-6 flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-50 text-primary rounded-full flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-bold">8</div>
              <div className="text-sm text-gray-500 font-medium">Active Members</div>
            </div>
          </div>
          <div className="card p-6 flex items-center gap-4">
            <div className="w-12 h-12 bg-emerald-50 text-success rounded-full flex items-center justify-center">
              <Target className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-bold">4</div>
              <div className="text-sm text-gray-500 font-medium">Ongoing Projects</div>
            </div>
          </div>
          <div className="card p-6 flex items-center gap-4">
            <div className="w-12 h-12 bg-amber-50 text-warning rounded-full flex items-center justify-center">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-bold">10</div>
              <div className="text-sm text-gray-500 font-medium">Published Reports</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            <section className="card p-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="font-heading text-2xl font-bold">Active Projects</h2>
                <Button variant="outline" size="sm" asChild><Link href="/projects">View All</Link></Button>
              </div>
              <div className="space-y-4">
                {[
                  { title: 'CEC Hackathon 2026', status: 'Ongoing', progress: 45 },
                  { title: 'Peer Tutoring Program', status: 'Ongoing', progress: 80 }
                ].map((project, i) => (
                  <Link key={i} href="/projects/slug" className="block p-4 border border-border rounded-xl hover:border-primary transition-colors group">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-bold group-hover:text-primary transition-colors">{project.title}</h4>
                      <span className="badge badge-info flex items-center gap-1"><Clock className="w-3 h-3" /> {project.status}</span>
                    </div>
                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                      <span>Progress</span>
                      <span>{project.progress}%</span>
                    </div>
                    <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                      <div className="h-full bg-primary" style={{ width: `${project.progress}%` }} />
                    </div>
                  </Link>
                ))}
              </div>
            </section>

            <section className="card p-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="font-heading text-2xl font-bold">Recent Reports</h2>
                <Button variant="outline" size="sm" asChild><Link href="/documents">View All</Link></Button>
              </div>
              <div className="divide-y divide-border">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="py-4 flex justify-between items-center group">
                    <div className="flex items-center gap-3">
                      <FileText className="w-5 h-5 text-gray-400 group-hover:text-primary transition-colors" />
                      <div>
                        <div className="font-medium group-hover:text-primary transition-colors">Mid-term Evaluation Results</div>
                        <div className="text-xs text-gray-500">Published on Oct 10, 2026</div>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" className="text-primary">Download</Button>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            <section className="card p-6">
              <h3 className="font-heading font-bold text-lg mb-4 border-b border-border pb-4">Committee Roster</h3>
              <div className="space-y-4">
                {[
                  { name: 'Juan Dela Cruz', role: 'Chairperson', image: 'J' },
                  { name: 'Maria Santos', role: 'Vice Chairperson', image: 'M' },
                  { name: 'Pedro Penduko', role: 'Member', image: 'P' },
                ].map((member, i) => (
                  <Link key={i} href="/officers/slug" className="flex items-center gap-3 group">
                    <div className="w-10 h-10 rounded-full bg-blue-100 text-primary flex items-center justify-center font-bold group-hover:bg-primary group-hover:text-white transition-colors">
                      {member.image}
                    </div>
                    <div>
                      <div className="font-medium text-gray-900 group-hover:text-primary transition-colors">{member.name}</div>
                      <div className="text-xs text-gray-500">{member.role}</div>
                    </div>
                  </Link>
                ))}
              </div>
              <Button variant="outline" className="w-full mt-6" asChild>
                <Link href="/officers">View All Officers</Link>
              </Button>
            </section>
          </div>

        </div>
      </div>
    </div>
  );
}
