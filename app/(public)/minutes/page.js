import { Users, Search, Filter, Calendar, FileText, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { createClient } from '../../lib/supabase/server';
import { DocumentPreview } from '../../components/DocumentPreview';

export const metadata = {
  title: 'Meeting Minutes | SERENA',
  description: 'Official meeting minutes of the CEC Student Council',
};

export default async function MinutesPage({ searchParams }) {
  const query = searchParams?.q || '';
  const supabase = await createClient();
  
  let dbQuery = supabase
    .from('meeting_minutes')
    .select('*')
    .eq('is_published', true)
    .is('deleted_at', null)
    .order('meeting_date', { ascending: false });

  if (query) {
    dbQuery = dbQuery.ilike('title', `%${query}%`);
  }

  const { data: minutes } = await dbQuery;

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="bg-white border-b border-border py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 text-primary font-semibold mb-4">
            <Users className="w-5 h-5" />
            <span>Official Records</span>
          </div>
          <h1 className="font-heading text-4xl font-bold mb-4">Meeting Minutes</h1>
          <p className="text-gray-600 max-w-2xl text-lg">
            Review the official minutes, agendas, and attendance records of all Student Council meetings to ensure open governance.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Search */}
        <form className="flex flex-col md:flex-row justify-between items-center gap-4 mb-10 bg-white p-4 rounded-xl border border-border shadow-sm">
          <div className="relative w-full md:w-96">
            <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              name="q"
              defaultValue={query}
              placeholder="Search minutes by keyword or date..." 
              className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          <div className="flex gap-2 w-full md:w-auto">
            <Button type="submit" className="w-full md:w-auto bg-primary text-white">
              Search
            </Button>
          </div>
        </form>

        <div className="space-y-6 max-w-5xl mx-auto">
          {!minutes?.length ? (
            <div className="text-center py-12 text-gray-500">No meeting minutes found.</div>
          ) : (
            minutes.map((minute) => (
              <div key={minute.id} className="card p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 hover:border-primary transition-colors group">
                <div className="flex items-start gap-4 flex-1">
                  <div className="w-12 h-12 bg-blue-50 text-primary rounded-xl flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:text-white transition-colors">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-xl mb-2 group-hover:text-primary transition-colors">{minute.title}</h3>
                    <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-gray-600">
                      {minute.committee && <span className="flex items-center gap-1 font-medium text-primary bg-blue-50 px-2 py-0.5 rounded"><Users className="w-4 h-4" /> {minute.committee}</span>}
                      <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {minute.meeting_date ? new Date(minute.meeting_date).toLocaleDateString() : new Date(minute.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col md:items-end w-full md:w-auto gap-3">
                  {minute.file_url ? (
                    <DocumentPreview url={minute.file_url} name={minute.title} type="application/pdf" />
                  ) : (
                    <Button variant="ghost" disabled className="w-full md:w-auto text-gray-400">
                      No Attachment
                    </Button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
