import { notFound } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '../../../lib/supabase/server';

export async function generateMetadata({ params }) {
  const supabase = await createClient();
  const { data: committee } = await supabase
    .from('committees')
    .select('name')
    .eq('id', params.id)
    .single();
    
  return {
    title: `${committee?.name || 'Committee'} | IRAYA`,
  };
}

export default async function CommitteePage({ params }) {
  const supabase = await createClient();
  const { data: committee } = await supabase
    .from('committees')
    .select('*, officers(id, name, position, photo_url)')
    .eq('id', params.id)
    .is('deleted_at', null)
    .single();

  if (!committee) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        <Link href="/committees" className="text-primary hover:underline mb-6 inline-block">
          &larr; Back to Committees
        </Link>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">{committee.name}</h1>
          <div className="prose max-w-none text-gray-700 whitespace-pre-wrap">
            {committee.description}
          </div>
        </div>
        
        {committee.officers && committee.officers.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Committee Members</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {committee.officers.map(officer => (
                <Link key={officer.id} href={`/officers/${officer.id}`} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:border-primary transition-colors flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full overflow-hidden bg-blue-100 flex-shrink-0">
                    {officer.photo_url ? (
                      <img src={officer.photo_url} alt={officer.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-primary font-bold text-xl">
                        {officer.name.charAt(0)}
                      </div>
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">{officer.name}</h3>
                    <p className="text-sm text-gray-500">{officer.position}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
