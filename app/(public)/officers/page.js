import Link from 'next/link';
import { User, Mail, Calendar, Users, Briefcase } from 'lucide-react';
import { createClient } from '../../lib/supabase/server';

export const metadata = {
  title: 'Council Officers | SERENA',
  description: 'Meet the Student Council Officers of the CEC Student Council',
};

export default async function OfficersPage() {
  const supabase = await createClient();
  const { data: officers } = await supabase
    .from('officers')
    .select('*, committees(name)')
    .eq('status', 'active')
    .is('deleted_at', null)
    .order('name');

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="bg-white border-b border-border py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 text-primary font-semibold mb-4">
            <User className="w-5 h-5" />
            <span>Leadership</span>
          </div>
          <h1 className="font-heading text-4xl font-bold mb-4">Council Officers</h1>
          <p className="text-gray-600 max-w-2xl text-lg">
            Meet the elected student leaders dedicated to serving the College of Engineering and Computational Sciences.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {!officers?.length ? (
            <div className="col-span-full text-center py-12 text-gray-500">No officers found.</div>
          ) : (
            officers.map((officer) => (
              <Link key={officer.id} href={`/officers/${officer.id}`} className="card overflow-hidden group hover:border-primary transition-all text-center pb-6 flex flex-col">
                <div className="h-24 bg-gradient-to-r from-primary to-primary-dark w-full relative mb-12">
                  <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 w-20 h-20 bg-white rounded-full p-1 border border-border shadow-sm">
                    {officer.photo_url ? (
                      <img src={officer.photo_url} alt={officer.name} className="w-full h-full rounded-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-blue-100 rounded-full flex items-center justify-center text-primary font-heading font-bold text-2xl group-hover:bg-primary group-hover:text-white transition-colors">
                        {officer.name.charAt(0)}
                      </div>
                    )}
                  </div>
                </div>
                <h3 className="font-bold text-lg mb-1 group-hover:text-primary transition-colors">{officer.name}</h3>
                <div className="text-sm text-gray-500 font-medium mb-3 line-clamp-1">{officer.position}</div>
                
                <div className="flex justify-center flex-wrap gap-2 mb-4 px-4 mt-auto">
                  {officer.committees?.name && (
                    <span className="badge bg-blue-50 text-primary">{officer.committees.name}</span>
                  )}
                  <span className="badge bg-gray-100 text-gray-600">Active</span>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
