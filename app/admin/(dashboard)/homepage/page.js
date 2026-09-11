'use client'

import { useState } from 'react'
import { Save, Plus, GripVertical, Image as ImageIcon, Layout, Eye, Trash2, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { saveHomepageConfig } from '../../../actions/settings'
import { toast } from 'sonner'

const defaultSections = [
  { id: 'hero', name: 'Hero Banner', enabled: true, type: 'hero' },
  { id: 'transparency', name: 'Transparency Dashboard', enabled: true, type: 'widget' },
  { id: 'announcements', name: 'Latest Announcements', enabled: true, type: 'feed' },
  { id: 'projects', name: 'Featured Projects', enabled: true, type: 'feed' },
]

export default function HomepageBuilder() {
  const [sections, setSections] = useState(defaultSections)
  const [saving, setSaving] = useState(false)
  const [heroConfig, setHeroConfig] = useState({
    title: 'Transparent Leadership. Open Governance.',
    subtitle: 'The official digital portal of the CEC Student Council.',
    primaryButton: 'View Transparency Report',
    primaryLink: '/transparency',
    secondaryButton: 'Submit Feedback',
    secondaryLink: '/feedback'
  })

  const handleToggle = (id) => {
    setSections(sections.map(s => s.id === id ? { ...s, enabled: !s.enabled } : s))
  }

  const handleSave = async () => {
    setSaving(true)
    const result = await saveHomepageConfig(heroConfig, sections)
    if (result?.error) toast.error(result.error)
    else toast.success('Homepage configuration saved!')
    setSaving(false)
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Homepage Builder</h1>
          <p className="text-sm text-gray-500">Configure the public landing page layout and content.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="flex items-center gap-2">
            <Eye className="w-4 h-4" /> Preview
          </Button>
          <Button onClick={handleSave} disabled={saving} className="flex items-center gap-2">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Layout Manager */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
            <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Layout className="w-5 h-5 text-primary" /> Active Sections
            </h3>
            <p className="text-xs text-gray-500 mb-4">Drag to reorder sections. Toggle to show or hide them on the public homepage.</p>
            
            <div className="space-y-3">
              {sections.map((section, index) => (
                <div key={section.id} className={`flex items-center justify-between p-3 rounded-lg border ${section.enabled ? 'bg-white border-gray-200 shadow-sm' : 'bg-gray-50 border-gray-200 opacity-60'}`}>
                  <div className="flex items-center gap-3">
                    <button className="cursor-grab text-gray-400 hover:text-gray-600">
                      <GripVertical className="w-4 h-4" />
                    </button>
                    <span className="text-sm font-medium text-gray-700">{section.name}</span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" checked={section.enabled} onChange={() => handleToggle(section.id)} />
                    <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>
              ))}
            </div>

            <Button variant="outline" className="w-full mt-4 flex items-center gap-2 border-dashed">
              <Plus className="w-4 h-4" /> Add Section
            </Button>
          </div>
        </div>

        {/* Right Column: Content Editor */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="border-b border-gray-100 bg-gray-50/50 p-4">
              <h3 className="font-bold text-gray-900">Hero Section Configuration</h3>
            </div>
            <div className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Main Headline</label>
                <input 
                  type="text" 
                  value={heroConfig.title} 
                  onChange={(e) => setHeroConfig({...heroConfig, title: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-lg font-bold" 
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Subtitle / Description</label>
                <textarea 
                  rows="2"
                  value={heroConfig.subtitle}
                  onChange={(e) => setHeroConfig({...heroConfig, subtitle: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary resize-none" 
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2 border-t border-gray-100">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Primary Button Text</label>
                  <input type="text" value={heroConfig.primaryButton} onChange={(e) => setHeroConfig({...heroConfig, primaryButton: e.target.value})} className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Primary Link</label>
                  <input type="text" value={heroConfig.primaryLink} onChange={(e) => setHeroConfig({...heroConfig, primaryLink: e.target.value})} className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-sm font-mono text-gray-500" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Secondary Button Text</label>
                  <input type="text" value={heroConfig.secondaryButton} onChange={(e) => setHeroConfig({...heroConfig, secondaryButton: e.target.value})} className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Secondary Link</label>
                  <input type="text" value={heroConfig.secondaryLink} onChange={(e) => setHeroConfig({...heroConfig, secondaryLink: e.target.value})} className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-sm font-mono text-gray-500" />
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100">
                <label className="block text-sm font-medium text-gray-700 mb-2">Background Image</label>
                <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 flex flex-col items-center justify-center bg-gray-50 hover:bg-gray-100 transition cursor-pointer">
                  <ImageIcon className="w-8 h-8 text-gray-400 mb-2" />
                  <span className="text-sm font-medium text-gray-600">Click to browse Media Library</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="border-b border-gray-100 bg-gray-50/50 p-4">
              <h3 className="font-bold text-gray-900">Featured Content</h3>
            </div>
            <div className="p-6">
              <p className="text-sm text-gray-500 mb-4">By default, the homepage automatically shows the 3 most recent announcements and 4 active projects. You can override this behavior below.</p>
              
              <div className="space-y-4">
                <label className="flex items-center gap-3">
                  <input type="radio" name="featured_mode" className="text-primary focus:ring-primary" defaultChecked />
                  <span className="text-sm text-gray-700 font-medium">Automatic (Most Recent)</span>
                </label>
                <label className="flex items-center gap-3 opacity-50 cursor-not-allowed">
                  <input type="radio" name="featured_mode" className="text-primary focus:ring-primary" disabled />
                  <span className="text-sm text-gray-700 font-medium">Manual Selection (Coming Soon)</span>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
