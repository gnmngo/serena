import { createClient } from '../lib/supabase/server';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, FileText, PieChart, Users, Megaphone, ShieldCheck } from 'lucide-react';
import Image from 'next/image';

// This is a Server Component, meaning we can fetch data directly here.
export default async function HomePage() {
  const supabase = await createClient();

  // 1. Fetch site settings for Hero config
  const { data: settingsData } = await supabase
    .from('site_settings')
    .select('setting_value')
    .eq('setting_key', 'homepage_config')
    .single();

  const config = settingsData?.setting_value || {
    hero_title: 'Transparent Leadership. Open Governance.',
    hero_subtitle: 'Welcome to the official transparency portal of the College of Engineering and Computational Sciences Student Council.',
    primary_button: 'View Financial Reports',
    primary_link: '/transparency',
    secondary_button: 'Explore Projects',
    secondary_link: '/projects'
  };

  // 2. Fetch Latest Announcements
  const { data: announcements } = await supabase
    .from('announcements')
    .select('id, title, content, category, created_at')
    .eq('is_published', true)
    .is('deleted_at', null)
    .order('is_pinned', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(3);

  // 3. Fetch Dashboard Stats (For now we'll count live records)
  const [{ count: projectCount }, { count: feedbackCount }] = await Promise.all([
    supabase.from('projects').select('*', { count: 'exact', head: true }).eq('status', 'ongoing').is('deleted_at', null),
    supabase.from('feedback').select('*', { count: 'exact', head: true }).eq('status', 'implemented').is('deleted_at', null)
  ]);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-white overflow-hidden border-b border-border">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-50 via-white to-white" />
        <div className="container mx-auto px-4 py-24 relative">
          <div className="max-w-3xl mx-auto text-center animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-primary text-sm font-medium mb-6">
              <ShieldCheck className="w-4 h-4" />
              <span>Official Digital Governance Portal</span>
            </div>
            <h1 className="font-heading text-5xl md:text-6xl font-bold tracking-tight text-gray-900 mb-6 leading-tight">
              {config.hero_title}
            </h1>
            <p className="text-lg text-gray-600 mb-8 leading-relaxed">
              {config.hero_subtitle}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button size="lg" className="w-full sm:w-auto h-12 px-8 text-base bg-primary hover:bg-primary-dark text-white rounded-xl shadow-lg shadow-primary/25" asChild>
                <Link href={config.primary_link || '/transparency'}>{config.primary_button || 'View Data'}</Link>
              </Button>
              <Button size="lg" variant="outline" className="w-full sm:w-auto h-12 px-8 text-base rounded-xl" asChild>
                <Link href={config.secondary_link || '/projects'}>{config.secondary_button || 'Learn More'}</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Transparency Dashboard Snapshot */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-end mb-10">
            <div>
              <h2 className="font-heading text-3xl font-bold mb-2">Transparency at a Glance</h2>
              <p className="text-gray-500">Live metrics from our operations.</p>
            </div>
            <Button variant="ghost" className="hidden sm:flex items-center gap-2 text-primary" asChild>
              <Link href="/data">View All Data <ArrowRight className="w-4 h-4" /></Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="card p-6 hover:-translate-y-1 transition-transform duration-300">
              <div className="w-12 h-12 rounded-lg bg-blue-50 flex items-center justify-center text-primary mb-4">
                <PieChart className="w-6 h-6" />
              </div>
              <div className="text-3xl font-bold mb-1">₱150K</div>
              <div className="text-sm text-gray-500 font-medium">Annual Budget</div>
            </div>
            
            <div className="card p-6 hover:-translate-y-1 transition-transform duration-300">
              <div className="w-12 h-12 rounded-lg bg-green-50 flex items-center justify-center text-success mb-4">
                <FileText className="w-6 h-6" />
              </div>
              <div className="text-3xl font-bold mb-1">100%</div>
              <div className="text-sm text-gray-500 font-medium">Liquidation Rate</div>
            </div>

            <div className="card p-6 hover:-translate-y-1 transition-transform duration-300">
              <div className="w-12 h-12 rounded-lg bg-yellow-50 flex items-center justify-center text-warning mb-4">
                <Megaphone className="w-6 h-6" />
              </div>
              <div className="text-3xl font-bold mb-1">{projectCount || 0}</div>
              <div className="text-sm text-gray-500 font-medium">Projects Ongoing</div>
            </div>

            <div className="card p-6 hover:-translate-y-1 transition-transform duration-300">
              <div className="w-12 h-12 rounded-lg bg-purple-50 flex items-center justify-center text-purple-600 mb-4">
                <Users className="w-6 h-6" />
              </div>
              <div className="text-3xl font-bold mb-1">{feedbackCount || 0}</div>
              <div className="text-sm text-gray-500 font-medium">Feedback Implemented</div>
            </div>
          </div>
        </div>
      </section>

      {/* Latest Announcements */}
      <section className="py-20 bg-white border-t border-border">
        <div className="container mx-auto px-4">
          <h2 className="font-heading text-3xl font-bold mb-10 text-center">Latest Updates</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {announcements?.length > 0 ? announcements.map((a) => (
              <Link href={`/announcements#ann-${a.id}`} key={a.id} className="card overflow-hidden group cursor-pointer hover:border-primary transition-all duration-300">
                <div className="h-48 bg-gray-100 flex items-center justify-center border-b border-gray-100">
                  <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-sm">
                    <Megaphone className="w-8 h-8 text-primary/40" />
                  </div>
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="badge badge-info">{a.category || 'General'}</span>
                    <span className="text-xs text-gray-500">{new Date(a.created_at).toLocaleDateString()}</span>
                  </div>
                  <h3 className="font-bold text-lg mb-2 group-hover:text-primary transition-colors line-clamp-2">{a.title}</h3>
                  <div 
                    className="text-gray-600 text-sm line-clamp-2 prose prose-sm max-w-none"
                    dangerouslySetInnerHTML={{ __html: a.content }}
                  />
                </div>
              </Link>
            )) : (
              <div className="col-span-3 text-center py-12 text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                No recent announcements available.
              </div>
            )}
          </div>
          <div className="mt-10 text-center">
            <Button variant="outline" asChild>
              <Link href="/announcements">Read All Announcements</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}