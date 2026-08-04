import { MapPin, Mail, Clock, MessageSquare, Globe, HelpCircle } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export const metadata = {
  title: 'Contact Us | SERENA',
  description: 'Contact the CEC Student Council',
};

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="bg-white border-b border-border py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 text-primary font-semibold mb-4">
            <Mail className="w-5 h-5" />
            <span>Get in Touch</span>
          </div>
          <h1 className="font-heading text-4xl font-bold mb-4">Contact Information</h1>
          <p className="text-gray-600 max-w-2xl text-lg">
            We are here to serve you. Reach out to the Student Council for inquiries, concerns, or partnership opportunities.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
          
          {/* Contact Details & Map */}
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="card p-6">
                <MapPin className="w-8 h-8 text-primary mb-4" />
                <h3 className="font-bold text-lg mb-2">Council Office</h3>
                <p className="text-sm text-gray-600">
                  Room 204, CEC Building<br />
                  Partido State University<br />
                  San Juan Bautista St.<br />
                  Goa, Camarines Sur
                </p>
              </div>
              <div className="card p-6">
                <Clock className="w-8 h-8 text-primary mb-4" />
                <h3 className="font-bold text-lg mb-2">Office Hours</h3>
                <div className="space-y-1 text-sm text-gray-600">
                  <div className="flex justify-between">
                    <span>Mon - Wed:</span>
                    <span>1:00 PM - 5:00 PM</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Thursday:</span>
                    <span>Closed (Meeting)</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Friday:</span>
                    <span>9:00 AM - 12:00 PM</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="card p-6">
              <h3 className="font-heading font-bold text-xl mb-4">Social Media & Email</h3>
              <div className="space-y-4">
                <a href="#" className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors border border-transparent hover:border-border">
                  <Globe className="w-6 h-6 text-blue-600" />
                  <div>
                    <div className="font-medium text-gray-900">Official Facebook Page</div>
                    <div className="text-sm text-gray-500">facebook.com/psucecsc</div>
                  </div>
                </a>
                <a href="#" className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors border border-transparent hover:border-border">
                  <MessageSquare className="w-6 h-6 text-blue-500" />
                  <div>
                    <div className="font-medium text-gray-900">Messenger Support</div>
                    <div className="text-sm text-gray-500">m.me/psucecsc</div>
                  </div>
                </a>
                <a href="mailto:cecsc@parsu.edu.ph" className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors border border-transparent hover:border-border">
                  <Mail className="w-6 h-6 text-red-500" />
                  <div>
                    <div className="font-medium text-gray-900">Official Email</div>
                    <div className="text-sm text-gray-500">cecsc@parsu.edu.ph</div>
                  </div>
                </a>
              </div>
            </div>

            {/* Google Map Placeholder */}
            <div className="card p-2 overflow-hidden h-64">
              <div className="w-full h-full bg-gray-100 rounded-lg flex items-center justify-center relative">
                <div className="absolute inset-0 bg-blue-50/50" />
                <div className="relative text-center z-10">
                  <MapPin className="w-8 h-8 text-primary mx-auto mb-2" />
                  <span className="text-gray-500 font-medium">Google Maps Embed</span>
                </div>
              </div>
            </div>
          </div>

          {/* FAQs & Feedback */}
          <div className="space-y-8">
            <div className="card p-8 bg-primary text-white text-center">
              <MessageSquare className="w-12 h-12 text-blue-200 mx-auto mb-4" />
              <h3 className="font-heading font-bold text-2xl mb-3">Have a suggestion or complaint?</h3>
              <p className="text-blue-100 mb-6">
                Use our dedicated transparency feedback portal to report issues, suggest improvements, or request specific records.
              </p>
              <Button asChild size="lg" className="w-full bg-white text-primary hover:bg-blue-50 font-bold text-lg h-14">
                <Link href="/feedback">Go to Feedback Portal</Link>
              </Button>
            </div>

            <div className="card p-8">
              <h3 className="font-heading font-bold text-2xl mb-6 flex items-center gap-2">
                <HelpCircle className="w-6 h-6 text-primary" /> Frequently Asked Questions
              </h3>
              
              <div className="space-y-6">
                <div>
                  <h4 className="font-bold text-gray-900 mb-2">How can I request a specific document?</h4>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    If the document is not available in the Document Center, you can submit a formal request via the Feedback Portal. Provide the exact title or subject matter, and we will process it within 3-5 working days.
                  </p>
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 mb-2">Are the financial records real-time?</h4>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    Financial records are updated after every official liquidation and audit period (usually monthly). You can view the exact &apos;Last Updated&apos; timestamp on each dataset in the Open Data Portal.
                  </p>
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 mb-2">Can I volunteer for a committee?</h4>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    Yes! We open volunteer applications at the beginning of every semester. Stay tuned to the Announcements page or our official Facebook page for the call for volunteers.
                  </p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
