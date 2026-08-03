import { MessageSquare, Paperclip, CheckCircle2, Clock, Info, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const metadata = {
  title: 'Feedback Portal | SERENA',
  description: 'Submit feedback and track suggestions for the CEC Student Council',
};

const dummyFeedback = [
  {
    id: 1,
    subject: 'Request for additional water dispensers',
    category: 'Facilities',
    status: 'Implemented',
    date: 'Oct 15, 2026',
    response: 'Two new water dispensers have been installed in the 3rd floor hallway.'
  },
  {
    id: 2,
    subject: 'Extend Library Hours during Midterms',
    category: 'Academics',
    status: 'Under Review',
    date: 'Oct 28, 2026',
    response: 'The council is currently coordinating with the Head Librarian regarding this request.'
  },
  {
    id: 3,
    subject: 'More programming competitions',
    category: 'Events',
    status: 'Approved',
    date: 'Sep 20, 2026',
    response: 'Approved. The CEC Hackathon is scheduled for November.'
  }
];

export default function FeedbackPortalPage() {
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
            <div className="card p-8 sticky top-24 shadow-lg shadow-gray-200/50">
              <h2 className="font-heading text-2xl font-bold mb-6">Submit Feedback</h2>
              <form className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-gray-700">Name (Optional)</label>
                    <input type="text" placeholder="Anonymous" className="w-full px-4 py-2 rounded-lg border border-border focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition-all" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-gray-700">Student Number (Optional)</label>
                    <input type="text" placeholder="202X-XXXXX" className="w-full px-4 py-2 rounded-lg border border-border focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition-all" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-gray-700">Category *</label>
                  <select className="w-full px-4 py-2 rounded-lg border border-border focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none bg-white transition-all">
                    <option>Academics & Evaluation</option>
                    <option>Facilities & Environment</option>
                    <option>Student Events & Activities</option>
                    <option>Financial Transparency</option>
                    <option>Other Concerns</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-gray-700">Subject *</label>
                  <input type="text" required placeholder="Brief summary of your feedback" className="w-full px-4 py-2 rounded-lg border border-border focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition-all" />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-gray-700">Message *</label>
                  <textarea required rows="5" placeholder="Provide detailed information..." className="w-full px-4 py-2 rounded-lg border border-border focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition-all resize-none"></textarea>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-gray-700">Attachment (Optional)</label>
                  <div className="border-2 border-dashed border-border rounded-lg p-4 text-center hover:bg-gray-50 transition-colors cursor-pointer">
                    <Paperclip className="w-6 h-6 text-gray-400 mx-auto mb-2" />
                    <span className="text-sm text-gray-500">Click to upload photo or document (Max 5MB)</span>
                  </div>
                </div>

                <Button className="w-full bg-primary hover:bg-primary-dark text-white text-lg h-12 rounded-xl mt-4">
                  Submit Feedback
                </Button>
              </form>
            </div>
          </div>

          {/* Public Feedback Tracking */}
          <div className="space-y-6">
            <h2 className="font-heading text-2xl font-bold mb-6">Public Feedback Tracker</h2>
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-5 mb-6 text-sm text-blue-900 flex gap-3">
              <Info className="w-5 h-5 shrink-0 text-primary" />
              <p>For transparency, all constructive feedback and their corresponding council actions are published here anonymously. Spam or inappropriate submissions are filtered.</p>
            </div>

            <div className="space-y-4">
              {dummyFeedback.map((item) => (
                <div key={item.id} className="card p-6">
                  <div className="flex justify-between items-start mb-3">
                    <span className="badge bg-gray-100 text-gray-600">{item.category}</span>
                    <span className="text-xs font-medium text-gray-400">{item.date}</span>
                  </div>
                  
                  <h3 className="font-bold text-lg text-gray-900 mb-4">{item.subject}</h3>
                  
                  <div className="bg-gray-50 rounded-lg p-4 border border-border">
                    <div className="flex items-center gap-2 mb-2 font-semibold text-sm">
                      Council Action:
                      {item.status === 'Implemented' && <span className="text-success flex items-center gap-1"><CheckCircle2 className="w-4 h-4" /> Implemented</span>}
                      {item.status === 'Approved' && <span className="text-primary flex items-center gap-1"><CheckCircle2 className="w-4 h-4" /> Approved</span>}
                      {item.status === 'Under Review' && <span className="text-warning flex items-center gap-1"><Clock className="w-4 h-4" /> Under Review</span>}
                      {item.status === 'Declined' && <span className="text-danger flex items-center gap-1"><XCircle className="w-4 h-4" /> Declined</span>}
                    </div>
                    <p className="text-sm text-gray-700">{item.response}</p>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="pt-4 text-center">
              <Button variant="outline">Load Previous Feedback</Button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
