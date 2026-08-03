'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Save, ArrowLeft, Loader2, Image as ImageIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { createAnnouncement } from '../../../../actions/announcements'
import { RichTextEditor } from '../../../components/RichTextEditor'

export default function NewAnnouncementPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [contentHtml, setContentHtml] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    
    const formData = new FormData(e.currentTarget)
    const result = await createAnnouncement(formData)
    
    if (result.error) {
      setError(result.error)
      setLoading(false)
    } else {
      router.push('/admin/announcements')
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/admin/announcements" className="p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">New Announcement</h1>
          <p className="text-sm text-gray-500">Draft a new post for the public portal.</p>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 text-red-600 border border-red-100 rounded-lg text-sm font-medium">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-6">
              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2">Title <span className="text-red-500">*</span></label>
                <input 
                  type="text" 
                  name="title"
                  required
                  placeholder="e.g. Official Suspension of Classes for Intramurals" 
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary font-medium"
                />
              </div>
              
              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2">Content <span className="text-red-500">*</span></label>
                <RichTextEditor content="" onChange={setContentHtml} />
                <input type="hidden" name="content" value={contentHtml} />
              </div>
            </div>
          </div>

          {/* Sidebar Settings */}
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-6">
              <h3 className="font-bold text-gray-900 border-b border-gray-100 pb-2">Publishing</h3>
              
              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2">Status</label>
                <select name="is_published" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-primary">
                  <option value="false">Draft</option>
                  <option value="true">Published</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2">Category</label>
                <select name="category" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-primary">
                  <option value="General">General</option>
                  <option value="Academics">Academics</option>
                  <option value="Events">Events</option>
                  <option value="Financial">Financial</option>
                </select>
              </div>

              <div className="flex items-start gap-3 pt-2">
                <input type="checkbox" name="is_pinned" id="is_pinned" value="true" className="mt-1 border-gray-300 text-primary focus:ring-primary rounded" />
                <label htmlFor="is_pinned" className="text-sm">
                  <span className="font-bold text-gray-900 block">Pin to Top</span>
                  <span className="text-gray-500">Keep this announcement at the top of the public feed.</span>
                </label>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-4">
              <h3 className="font-bold text-gray-900 border-b border-gray-100 pb-2">Featured Image</h3>
              <div className="border-2 border-dashed border-gray-200 rounded-lg p-6 text-center hover:bg-gray-50 transition cursor-pointer">
                <ImageIcon className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <span className="text-sm font-medium text-gray-600 block mb-1">Select from Media Library</span>
                <span className="text-xs text-gray-400">1200 x 630px recommended</span>
              </div>
            </div>
            
            <Button type="submit" disabled={loading} className="w-full h-12 text-base font-bold bg-primary hover:bg-primary-dark">
              {loading ? <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Saving...</> : <><Save className="w-5 h-5 mr-2" /> Save Announcement</>}
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}
