import { notFound } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '../../../lib/supabase/server';

export async function generateMetadata({ params }) {
  const supabase = await createClient();
  const { data: announcement } = await supabase
    .from('announcements')
    .select('title')
    .eq('id', params.id)
    .single();
    
  return {
    title: `${announcement?.title || 'Announcement'} | IRAYA`,
  };
}

export default async function AnnouncementPage({ params }) {
  const supabase = await createClient();
  const { data: announcement } = await supabase
    .from('announcements')
    .select('*, officers(name)')
    .eq('id', params.id)
    .is('deleted_at', null)
    .eq('is_published', true)
    .single();

  if (!announcement) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        <Link href="/announcements" className="text-primary hover:underline mb-6 inline-block">
          &larr; Back to Announcements
        </Link>
        <article className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 md:p-12">
          <div className="mb-8 text-center">
            {announcement.category && (
              <span className="inline-block bg-blue-100 text-primary text-sm font-semibold px-3 py-1 rounded-full mb-4">
                {announcement.category}
              </span>
            )}
            <h1 className="text-3xl md:text-5xl font-bold text-gray-900 mb-4">{announcement.title}</h1>
            <div className="text-gray-500 text-sm flex items-center justify-center gap-4">
              <span>{new Date(announcement.published_at || announcement.created_at).toLocaleDateString()}</span>
              {announcement.officers?.name && (
                <>
                  <span>•</span>
                  <span>By {announcement.officers.name}</span>
                </>
              )}
            </div>
          </div>
          <div 
            className="prose max-w-none text-gray-700"
            dangerouslySetInnerHTML={{ __html: announcement.content }}
          />
        </article>
      </div>
    </div>
  );
}
