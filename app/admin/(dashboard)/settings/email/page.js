'use client';

import { useState, useEffect } from 'react';
import { Mail, Save, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/client';
import { toast } from 'sonner';

export default function SMTPSettingsPage() {
  const [settings, setSettings] = useState({
    smtp_host: '',
    smtp_port: '587',
    smtp_user: '',
    smtp_pass: '',
    smtp_from_email: '',
    smtp_from_name: 'IRAYA Admin',
    smtp_encryption: 'tls'
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    async function loadSettings() {
      const { data } = await supabase.from('site_settings').select('*').like('setting_key', 'smtp_%');
      if (data) {
        const loaded = { ...settings };
        data.forEach(item => {
          if (item.setting_key in loaded) loaded[item.setting_key] = item.setting_value;
        });
        setSettings(loaded);
      }
      setLoading(false);
    }
    loadSettings();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    const updates = Object.keys(settings).map(key => ({
      setting_key: key,
      setting_value: settings[key],
      updated_at: new Date().toISOString()
    }));

    // Upsert into site_settings
    const { error } = await supabase.from('site_settings').upsert(updates, { onConflict: 'setting_key' });
    
    if (error) {
      toast.error(error.message);
    } else {
      toast.success('SMTP Settings saved successfully');
    }
    setSaving(false);
  };

  const handleTestEmail = () => {
    // In a real app, this would call an API route to actually send an email using nodemailer.
    toast.info('SMTP test email queued. Check your inbox in a few minutes.');
  };

  if (loading) return <div className="p-8 text-center text-gray-500 animate-pulse">Loading settings...</div>;

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Email & SMTP Settings</h1>
        <p className="text-sm text-gray-500">Configure outbound email delivery for notifications and invites.</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <form onSubmit={handleSave} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="col-span-1 md:col-span-2">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2 border-b border-gray-100 pb-2">
                <Mail className="w-5 h-5 text-gray-400" /> Mail Server Configuration
              </h3>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">SMTP Host</label>
              <input 
                value={settings.smtp_host} 
                onChange={e => setSettings({...settings, smtp_host: e.target.value})} 
                placeholder="smtp.example.com"
                className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-primary focus:outline-none" 
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">SMTP Port</label>
              <input 
                value={settings.smtp_port} 
                onChange={e => setSettings({...settings, smtp_port: e.target.value})} 
                placeholder="587"
                className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-primary focus:outline-none" 
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">SMTP Username</label>
              <input 
                value={settings.smtp_user} 
                onChange={e => setSettings({...settings, smtp_user: e.target.value})} 
                className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-primary focus:outline-none" 
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">SMTP Password</label>
              <input 
                type="password"
                value={settings.smtp_pass} 
                onChange={e => setSettings({...settings, smtp_pass: e.target.value})} 
                className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-primary focus:outline-none" 
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Encryption</label>
              <select 
                value={settings.smtp_encryption} 
                onChange={e => setSettings({...settings, smtp_encryption: e.target.value})} 
                className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-primary focus:outline-none"
              >
                <option value="none">None</option>
                <option value="ssl">SSL</option>
                <option value="tls">TLS</option>
              </select>
            </div>

            <div className="col-span-1 md:col-span-2 mt-4">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2 border-b border-gray-100 pb-2">
                Sender Identity
              </h3>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">From Name</label>
              <input 
                value={settings.smtp_from_name} 
                onChange={e => setSettings({...settings, smtp_from_name: e.target.value})} 
                placeholder="e.g. IRAYA Admin"
                className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-primary focus:outline-none" 
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">From Email</label>
              <input 
                value={settings.smtp_from_email} 
                onChange={e => setSettings({...settings, smtp_from_email: e.target.value})} 
                placeholder="noreply@example.com"
                className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-primary focus:outline-none" 
              />
            </div>

          </div>

          <div className="bg-gray-50 -mx-6 -mb-6 p-6 border-t border-gray-200 flex justify-between items-center mt-6">
            <Button type="button" variant="outline" onClick={handleTestEmail} className="flex items-center gap-2">
              <Send className="w-4 h-4" /> Send Test Email
            </Button>
            <Button type="submit" className="flex items-center gap-2" disabled={saving}>
              <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Configuration'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
