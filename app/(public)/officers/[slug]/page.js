import Link from 'next/link';
import { ArrowLeft, Mail, Calendar, Users, CheckCircle2, FileText, Target } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const metadata = {
  title: 'Officer Profile | SERENA',
  description: 'Detailed profile of a CEC Student Council officer',
};

export default function OfficerProfilePage({ params }) {
  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Hero Section */}
      <div className="bg-white border-b border-border py-12">
        <div className="container mx-auto px-4">
          <Link href="/officers" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-primary mb-8 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Officers
          </Link>
          
          <div className="flex flex-col md:flex-row gap-8 items-start md:items-center">
            <div className="w-32 h-32 bg-blue-100 text-primary rounded-2xl flex items-center justify-center font-heading font-bold text-5xl shrink-0">
              J
            </div>
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="badge bg-blue-50 text-primary px-3 py-1 text-sm">President</span>
                <span className="badge badge-success flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Active Term</span>
              </div>
              <h1 className="font-heading text-4xl font-bold mb-2">Juan Dela Cruz</h1>
              <p className="text-gray-600 text-lg flex items-center gap-4">
                <span className="flex items-center gap-1"><Users className="w-4 h-4" /> Executive Committee</span>
                <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> A.Y. 2026 - 2027</span>
              </p>
            </div>
            <div className="md:ml-auto">
              <Button className="flex items-center gap-2 bg-primary hover:bg-primary-dark">
                <Mail className="w-4 h-4" /> Contact Officer
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            <section className="card p-8">
              <h2 className="font-heading text-2xl font-bold mb-4">Biography</h2>
              <p className="text-gray-700 leading-relaxed">
                Juan Dela Cruz is a 4th-year BS Computer Engineering student dedicated to transparent leadership and student empowerment. As the elected President for the 2026-2027 academic year, he oversees all council operations, ensures budget transparency, and spearheads college-wide initiatives aimed at bridging the gap between the student body and the administration.
              </p>
            </section>

            <section className="card p-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="font-heading text-2xl font-bold">Led Projects</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { title: 'CEC Hackathon 2026', status: 'Ongoing', progress: 45 },
                  { title: 'Digital Faculty Evaluation', status: 'Completed', progress: 100 }
                ].map((project, i) => (
                  <Link key={i} href="/projects/slug" className="block p-5 border border-border rounded-xl hover:border-primary transition-colors group bg-gray-50">
                    <div className="flex items-center gap-2 mb-2 text-gray-500">
                      <Target className="w-4 h-4" />
                      <span className="text-xs font-medium uppercase tracking-wider">Project Lead</span>
                    </div>
                    <h4 className="font-bold text-gray-900 group-hover:text-primary transition-colors mb-2">{project.title}</h4>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">{project.status}</span>
                      <span className="font-bold">{project.progress}%</span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>

            <section className="card p-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="font-heading text-2xl font-bold">Authored Reports & Resolutions</h2>
              </div>
              <div className="divide-y divide-border">
                {[
                  { title: 'State of the College Address 2026', date: 'Sep 1, 2026' },
                  { title: 'Resolution for Library Extended Hours', date: 'Aug 20, 2026' },
                ].map((doc, i) => (
                  <div key={i} className="py-4 flex justify-between items-center group">
                    <div className="flex items-center gap-3">
                      <FileText className="w-5 h-5 text-gray-400 group-hover:text-primary transition-colors" />
                      <div>
                        <div className="font-medium group-hover:text-primary transition-colors">{doc.title}</div>
                        <div className="text-xs text-gray-500">{doc.date}</div>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" className="text-primary">Download</Button>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="card p-6">
              <h3 className="font-heading font-bold text-lg mb-4 border-b border-border pb-4">Performance Metrics</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm font-medium mb-1">
                    <span className="text-gray-600">Meeting Attendance</span>
                    <span>100%</span>
                  </div>
                  <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                    <div className="h-full bg-success w-full" />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Present in 12/12 meetings</p>
                </div>
                <div>
                  <div className="flex justify-between text-sm font-medium mb-1">
                    <span className="text-gray-600">Project Completion</span>
                    <span>85%</span>
                  </div>
                  <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                    <div className="h-full bg-primary" style={{ width: '85%' }} />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Leading 2 active projects</p>
                </div>
              </div>
            </div>

            <div className="card p-6 bg-blue-50 border-blue-100">
              <h3 className="font-heading font-bold text-primary mb-2">Office Hours</h3>
              <p className="text-sm text-blue-900 mb-4">Available for student consultations at the CEC Student Council Office.</p>
              <div className="space-y-2 text-sm text-blue-800">
                <div className="flex justify-between">
                  <span className="font-medium">Mon - Wed:</span>
                  <span>1:00 PM - 5:00 PM</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Friday:</span>
                  <span>9:00 AM - 12:00 PM</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
