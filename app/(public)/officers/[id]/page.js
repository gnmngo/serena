import { notFound } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '../../../lib/supabase/server';

export async function generateMetadata({ params }) {
  const supabase = await createClient();
  const { data: officer } = await supabase
    .from('officers')
    .select('name')
    .eq('id', params.id)
    .single();
    
  return {
    title: `${officer?.name || 'Officer'} | IRAYA`,
  };
}

export default async function OfficerPage({ params }) {
  const supabase = await createClient();
  const { data: officer } = await supabase
    .from('officers')
    .select('*, committees(name)')
    .eq('id', params.id)
    .is('deleted_at', null)
    .single();

  if (!officer) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-3xl mx-auto px-4">
        <Link href="/officers" className="text-primary hover:underline mb-6 inline-block">
          &larr; Back to Officers
        </Link>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            <div className="w-48 h-48 rounded-full overflow-hidden flex-shrink-0 bg-blue-100 border border-gray-200">
              {officer.photo_url ? (
                <img src={officer.photo_url} alt={officer.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-primary font-bold text-5xl">
                  {officer.name.charAt(0)}
                </div>
              )}
            </div>
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">{officer.name}</h1>
              <p className="text-xl text-gray-600 mb-4">{officer.position}</p>
              
              <div className="flex flex-wrap gap-2 mb-6">
                {officer.committees?.name && (
                  <span className="bg-blue-50 text-primary px-3 py-1 rounded-full text-sm font-medium">
                    {officer.committees.name}
                  </span>
                )}
              </div>
              
              <div className="space-y-4">
                {officer.contact_email && (
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900">Email</h3>
                    <a href={`mailto:${officer.contact_email}`} className="text-primary hover:underline">
                      {officer.contact_email}
                    </a>
                  </div>
                )}
                
                {(officer.term_start || officer.term_end) && (
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900">Term</h3>
                    <p className="text-gray-600">
                      {officer.term_start ? new Date(officer.term_start).toLocaleDateString() : 'N/A'} - {officer.term_end ? new Date(officer.term_end).toLocaleDateString() : 'Present'}
                    </p>
                  </div>
                )}
                
                {officer.biography && (
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900">Biography</h3>
                    <div className="prose text-gray-700 whitespace-pre-wrap">
                      {officer.biography}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
