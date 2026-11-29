import { MapPin, Mail, Clock, MessageSquare, Globe, HelpCircle } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/server';

export const metadata = {
  title: 'Contact Us | IRAYA',
  description: 'Contact the CEC Student Council',
};

export const dynamic = 'force-dynamic';

async function getContactInfo() {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from('site_settings')
      .select('setting_value')
      .eq('setting_key', 'contact_info')
      .maybeSingle();
    return data?.setting_value || {};
  } catch {
    return {};
  }
}

function lines(text) {
  return String(text || '').split('\n').map((l) => l.trim()).filter(Boolean);
}

export default async function ContactPage() {
  const info = await getContactInfo();
  const addressLines = lines(info.office_address);
  const hourLines = lines(info.office_hours);
  const hasSocial = info.facebook_url || info.messenger_url || info.email;
  const linkClass = 'flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors border border-transparent hover:border-border';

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
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="card p-6">
                <MapPin className="w-8 h-8 text-primary mb-4" />
                <h3 className="font-bold text-lg mb-2">Council Office</h3>
                {addressLines.length ? (
                  <p className="text-sm text-gray-600">
                    {addressLines.map((l, i) => (<span key={i}>{l}<br /></span>))}
                  </p>
                ) : (
                  <p className="text-sm text-gray-400">Not yet provided.</p>
                )}
              </div>
              <div className="card p-6">
                <Clock className="w-8 h-8 text-primary mb-4" />
                <h3 className="font-bold text-lg mb-2">Office Hours</h3>
                {hourLines.length ? (
                  <div className="space-y-1 text-sm text-gray-600">
                    {hourLines.map((l, i) => {
                      const idx = l.indexOf(':');
                      const isPair = idx > 0 && idx < l.length - 1 && /[a-zA-Z]/.test(l.slice(0, idx));
                      return isPair ? (
                        <div key={i} className="flex justify-between gap-2">
                          <span>{l.slice(0, idx + 1)}</span>
                          <span className="text-right">{l.slice(idx + 1).trim()}</span>
                        </div>
                      ) : (<div key={i}>{l}</div>);
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-gray-400">Not yet provided.</p>
                )}
              </div>
            </div>

            {hasSocial && (
              <div className="card p-6">
                <h3 className="font-heading font-bold text-xl mb-4">Social Media &amp; Email</h3>
                <div className="space-y-4">
                  {info.facebook_url && (
                    <a href={info.facebook_url} target="_blank" rel="noopener noreferrer" className={linkClass}>
                      <Globe className="w-6 h-6 text-blue-600" />
                      <div>
                        <div className="font-medium text-gray-900">Official Facebook Page</div>
                        <div className="text-sm text-gray-500 break-all">{info.facebook_url.replace(/^https?:\/\//, '')}</div>
                      </div>
                    </a>
                  )}
                  {info.messenger_url && (
                    <a href={info.messenger_url} target="_blank" rel="noopener noreferrer" className={linkClass}>
                      <MessageSquare className="w-6 h-6 text-blue-500" />
                      <div>
                        <div className="font-medium text-gray-900">Messenger Support</div>
                        <div className="text-sm text-gray-500 break-all">{info.messenger_url.replace(/^https?:\/\//, '')}</div>
                      </div>
                    </a>
                  )}
                  {info.email && (
                    <a href={`mailto:${info.email}`} className={linkClass}>
                      <Mail className="w-6 h-6 text-red-500" />
                      <div>
                        <div className="font-medium text-gray-900">Official Email</div>
                        <div className="text-sm text-gray-500">{info.email}</div>
                      </div>
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>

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
                    If the document is not available in the Document Center, you can submit a request via the Feedback Portal. Provide the exact title or subject matter of the record you need.
                  </p>
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 mb-2">Are the financial records real-time?</h4>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    Financial records are published by the council treasurer and shown as they are recorded. Each dataset in the Open Data Portal shows its own &apos;Last updated&apos; timestamp.
                  </p>
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 mb-2">Can I volunteer for a committee?</h4>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    Watch the Announcements page for any call for volunteers, or reach out to the council through the contact details on this page.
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
