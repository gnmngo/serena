import { MessageSquare, CheckCircle2, Clock, Info, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FeedbackForm } from '../../components/FeedbackForm';
import { createClient } from '../../lib/supabase/server';

export const metadata = {
  title: 'Feedback Portal | SERENA',
  description: 'Submit feedback and track suggestions for the CEC Student Council',
};

export default async function FeedbackPortalPage() {
  const supabase = await createClient();
  const { data: feedback } = await supabase
    .from('feedback')
    .select('*')
    .eq('is_public', true)
    .is('deleted_at', null)
    .order('created_at', { ascending: false });

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="bg-white border-b border-border py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 text-primary font-semibold mb-4">
            <MessageSquare className="w-5 h-5" />
            <span>Voice of the Students</span>
          </div>
          <h1 className="font-heading text-4xl font-bold mb-4">Feedback Portal</h1>
          <p className="text-gray-600 max-w-2xl text-lg">
            Your voice matters. Submit suggestions, report issues, or provide feedback anonymously. Track the status of your concerns publicly.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
          
          {/* Submission Form */}
          <div>
            <FeedbackForm />
          </div>

          {/* Public Feedback Tracking */}
          <div className="space-y-6">
            <h2 className="font-heading text-2xl font-bold mb-6">Public Feedback Tracker</h2>
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-5 mb-6 text-sm text-blue-900 flex gap-3">
              <Info className="w-5 h-5 shrink-0 text-primary" />
              <p>For transparency, all constructive feedback and their corresponding council actions are published here anonymously. Spam or inappropriate submissions are filtered.</p>
            </div>

            <div className="space-y-4">
              {!feedback?.length ? (
                <div className="text-center py-12 text-gray-500">No public feedback available yet.</div>
              ) : (
                feedback.map((item) => (
                  <div key={item.id} className="card p-6">
                    <div className="flex justify-between items-start mb-3">
                      <span className="badge bg-gray-100 text-gray-600">{item.category}</span>
                      <span className="text-xs font-medium text-gray-400">{new Date(item.created_at).toLocaleDateString()}</span>
                    </div>
                    
                    <h3 className="font-bold text-lg text-gray-900 mb-4">{item.subject}</h3>
                    
                    <div className="bg-gray-50 rounded-lg p-4 border border-border">
                      <div className="flex items-center gap-2 mb-2 font-semibold text-sm">
                        Council Action:
                        {item.status === 'resolved' && <span className="text-emerald-600 flex items-center gap-1"><CheckCircle2 className="w-4 h-4" /> Resolved</span>}
                        {item.status === 'approved' && <span className="text-primary flex items-center gap-1"><CheckCircle2 className="w-4 h-4" /> Approved</span>}
                        {item.status === 'received' && <span className="text-amber-600 flex items-center gap-1"><Clock className="w-4 h-4" /> Under Review</span>}
                        {item.status === 'declined' && <span className="text-red-600 flex items-center gap-1"><XCircle className="w-4 h-4" /> Declined</span>}
                      </div>
                      {item.admin_response ? (
                        <p className="text-sm text-gray-700">{item.admin_response}</p>
                      ) : (
                        <p className="text-sm text-gray-500 italic">No response provided yet.</p>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
            
            {feedback?.length > 0 && (
              <div className="pt-4 text-center">
                <Button variant="outline">Load Previous Feedback</Button>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
