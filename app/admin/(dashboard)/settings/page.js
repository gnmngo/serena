'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Loader2, Save, Mail, Activity, ChevronRight } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { getSetting, saveSetting } from '@/actions/settings'

const EMPTY = {
  office_address: '',
  office_hours: '',
  facebook_url: '',
  messenger_url: '',
  email: '',
}

export default function SettingsAdminPage() {
  const [form, setForm] = useState(EMPTY)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    async function load() {
      try {
        const saved = await getSetting('contact_info')
        setForm({ ...EMPTY, ...(saved || {}) })
      } catch (e) {
        toast.error('Failed to load settings: ' + e.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  async function handleSave(e) {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await saveSetting('contact_info', form)
      if (res?.error) toast.error(res.error)
      else toast.success('Contact information saved. The public Contact page is updated.')
    } catch (err) {
      toast.error('Failed to save: ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  const input = 'w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary text-sm'

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-sm text-gray-500">Organization contact details shown on the public Contact page.</p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <Link href="/admin/settings/email" className="flex items-center justify-between bg-white border border-gray-200 rounded-xl p-4 hover:border-primary transition-colors">
          <span className="flex items-center gap-3 text-sm font-medium text-gray-800"><Mail className="w-5 h-5 text-primary" /> Email settings</span>
          <ChevronRight className="w-4 h-4 text-gray-400" />
        </Link>
        <Link href="/admin/settings/system" className="flex items-center justify-between bg-white border border-gray-200 rounded-xl p-4 hover:border-primary transition-colors">
          <span className="flex items-center gap-3 text-sm font-medium text-gray-800"><Activity className="w-5 h-5 text-primary" /> System health</span>
          <ChevronRight className="w-4 h-4 text-gray-400" />
        </Link>
      </div>

      {loading ? (
        <div className="p-12 text-center text-gray-500 flex flex-col items-center"><Loader2 className="w-8 h-8 animate-spin mb-4" />Loading settings...</div>
      ) : (
        <form onSubmit={handleSave} className="bg-white border border-gray-200 rounded-xl p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Council office address</label>
            <textarea rows={3} value={form.office_address} onChange={set('office_address')} className={input + ' resize-none'} placeholder={'Room, building\nUniversity\nCity, Province'} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Office hours</label>
            <textarea rows={3} value={form.office_hours} onChange={set('office_hours')} className={input + ' resize-none'} placeholder={'Mon - Wed: 1:00 PM - 5:00 PM\nFriday: 9:00 AM - 12:00 PM'} />
            <p className="text-xs text-gray-500 mt-1">One line per entry. Use &quot;label: hours&quot; to align them.</p>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Official email</label>
              <input type="email" value={form.email} onChange={set('email')} className={input} placeholder="council@parsu.edu.ph" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Facebook page URL</label>
              <input type="url" value={form.facebook_url} onChange={set('facebook_url')} className={input} placeholder="https://facebook.com/..." />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Messenger URL</label>
              <input type="url" value={form.messenger_url} onChange={set('messenger_url')} className={input} placeholder="https://m.me/..." />
            </div>
          </div>
          <div className="flex justify-end pt-2 border-t border-gray-100">
            <Button type="submit" disabled={saving} className="flex items-center gap-2 min-w-[120px]">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {saving ? 'Saving...' : 'Save changes'}
            </Button>
          </div>
        </form>
      )}
    </div>
  )
}
