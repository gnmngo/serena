import Link from 'next/link';
import { Users, FileText, Target, Activity } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const metadata = {
  title: 'Committees | SERENA',
  description: 'Committees of the CEC Student Council',
};

const dummyCommittees = [
  {
    slug: 'executive',
    name: 'Executive Committee',
    description: 'Oversees the general operations and strategic direction of the council.',
    membersCount: 5,
    projectsCount: 12,
    reportsCount: 34
  },
  {
    slug: 'academic-affairs',
    name: 'Academic Affairs',
    description: 'Focuses on student academic welfare, tutorials, and academic competitions.',
    membersCount: 8,
    projectsCount: 4,
    reportsCount: 10
  },
  {
    slug: 'finance',
    name: 'Finance Committee',
    description: 'Manages budgets, financial reports, and liquidations for transparency.',
    membersCount: 4,
    projectsCount: 2,
    reportsCount: 24
  },
  {
    slug: 'sports-recreation',
    name: 'Sports & Recreation',
    description: 'Organizes intramurals, e-sports tournaments, and physical wellness programs.',
    membersCount: 10,
    projectsCount: 5,
    reportsCount: 8
  }
];

export default function CommitteesPage() {
  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="bg-white border-b border-border py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 text-primary font-semibold mb-4">
            <Users className="w-5 h-5" />
            <span>Council Structure</span>
          </div>
          <h1 className="font-heading text-4xl font-bold mb-4">Standing Committees</h1>
          <p className="text-gray-600 max-w-2xl text-lg">
            Meet the dedicated committees driving the initiatives of the CEC Student Council. Explore their responsibilities, ongoing projects, and official reports.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
          {dummyCommittees.map((committee) => (
            <Link key={committee.slug} href={`/committees/${committee.slug}`} className="card p-8 group hover:border-primary transition-all">
              <h2 className="font-heading text-2xl font-bold mb-3 group-hover:text-primary transition-colors">{committee.name}</h2>
              <p className="text-gray-600 mb-6 min-h-[48px]">{committee.description}</p>
              
              <div className="grid grid-cols-3 gap-4 py-6 border-t border-b border-border mb-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">{committee.membersCount}</div>
                  <div className="text-xs text-gray-500 font-medium uppercase tracking-wider mt-1 flex items-center justify-center gap-1"><Users className="w-3 h-3" /> Members</div>
                </div>
                <div className="text-center border-l border-r border-border">
                  <div className="text-2xl font-bold text-gray-900">{committee.projectsCount}</div>
                  <div className="text-xs text-gray-500 font-medium uppercase tracking-wider mt-1 flex items-center justify-center gap-1"><Target className="w-3 h-3" /> Projects</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">{committee.reportsCount}</div>
                  <div className="text-xs text-gray-500 font-medium uppercase tracking-wider mt-1 flex items-center justify-center gap-1"><FileText className="w-3 h-3" /> Reports</div>
                </div>
              </div>

              <div className="flex items-center text-primary font-medium text-sm group-hover:underline">
                View Committee Details &rarr;
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
