import Link from 'next/link';
import { Users, FileText, Target, Activity } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { createClient } from '../../lib/supabase/server';

export const metadata = {
  title: 'Committees | SERENA',
  description: 'Committees of the CEC Student Council',
};

export default async function CommitteesPage() {
  const supabase = await createClient();
  
  const { data: committees } = await supabase
    .from('committees')
    .select('*')
    .is('deleted_at', null)
    .order('name');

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
          {!committees?.length ? (
            <div className="col-span-full text-center py-12 text-gray-500">No committees found.</div>
          ) : (
            committees.map((committee) => (
              <Link key={committee.id} href={`/committees/${committee.id}`} className="card p-8 group hover:border-primary transition-all">
                <h2 className="font-heading text-2xl font-bold mb-3 group-hover:text-primary transition-colors">{committee.name}</h2>
                <p className="text-gray-600 mb-6 min-h-[48px]">{committee.description}</p>
                
                <div className="grid grid-cols-3 gap-4 py-6 border-t border-b border-border mb-6">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-900">-</div>
                    <div className="text-xs text-gray-500 font-medium uppercase tracking-wider mt-1 flex items-center justify-center gap-1"><Users className="w-3 h-3" /> Members</div>
                  </div>
                  <div className="text-center border-l border-r border-border">
                    <div className="text-2xl font-bold text-gray-900">-</div>
                    <div className="text-xs text-gray-500 font-medium uppercase tracking-wider mt-1 flex items-center justify-center gap-1"><Target className="w-3 h-3" /> Projects</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-900">-</div>
                    <div className="text-xs text-gray-500 font-medium uppercase tracking-wider mt-1 flex items-center justify-center gap-1"><FileText className="w-3 h-3" /> Reports</div>
                  </div>
                </div>

                <div className="flex items-center text-primary font-medium text-sm group-hover:underline">
                  View Committee Details &rarr;
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
