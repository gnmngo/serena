'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Save, ArrowLeft, Loader2, Image as ImageIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { getProjectById, updateProject } from '@/actions/projects'
import { RichTextEditor } from '../../../components/RichTextEditor'
import { toast } from 'sonner'

export default function EditProjectPage({ params }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [error, setError] = useState('')
  const [contentHtml, setContentHtml] = useState('')
  const [project, setProject] = useState(null)

  useEffect(() => {
    async function loadData() {
      try {
        const data = await getProjectById(params.id)
        if (!data) {
          setError('Project not found')
        } else {
          setProject(data)
          setContentHtml(data.description || '')
        }
      } catch (err) {
        setError('Failed to load project')
      } finally {
        setFetching(false)
      }
    }
    loadData()
  }, [params.id])

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    
    const formData = new FormData(e.currentTarget)
    formData.set('description', contentHtml)
    
    const result = await updateProject(params.id, formData)
    
    if (result?.error) {
      setError(result.error)
      toast.error(result.error)
      setLoading(false)
    } else {
      toast.success('Project updated successfully')
      router.push('/admin/projects')
    }
  }

  if (fetching) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!project) {
    return (
      <div className="max-w-4xl mx-auto space-y-6 pb-20">
        <div className="p-4 bg-red-50 text-red-600 border border-red-100 rounded-lg text-sm font-medium">
          {error || 'Project not found'}
        </div>
        <Link href="/admin/projects">
          <Button variant="outline"><ArrowLeft className="w-4 h-4 mr-2" /> Back to Projects</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/admin/projects" className="p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Edit Project</h1>
          <p className="text-sm text-gray-500">Update the council initiative or project.</p>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 text-red-600 border border-red-100 rounded-lg text-sm font-medium">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-6">
              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2">Project Title <span className="text-red-500">*</span></label>
                <input type="text" name="title" required defaultValue={project.title} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary font-medium" />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-900 mb-2">Status</label>
                  <select name="status" defaultValue={project.status} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm">
                    <option value="planned">Planned</option>
                    <option value="ongoing">Ongoing</option>
                    <option value="completed">Completed</option>
                    <option value="delayed">Delayed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-900 mb-2">Completion %</label>
                  <input type="number" name="completion_percentage" min="0" max="100" defaultValue={project.completion_percentage || 0} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2">Detailed Description</label>
                <RichTextEditor content={contentHtml} onChange={setContentHtml} />
                <input type="hidden" name="description" value={contentHtml} />
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-6">
              <h3 className="font-bold text-gray-900 border-b border-gray-100 pb-2">Publishing & Budget</h3>
              
              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2">Visibility</label>
                <select name="is_published" defaultValue={project.is_published?.toString()} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm">
                  <option value="false">Draft</option>
                  <option value="true">Published</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2">Budget Allocation (₱)</label>
                <input type="number" name="budget" step="0.01" defaultValue={project.budget || "0.00"} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
              </div>
            </div>

            <Button type="submit" disabled={loading} className="w-full h-12 text-base font-bold bg-primary">
              {loading ? <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Saving...</> : <><Save className="w-5 h-5 mr-2" /> Save Changes</>}
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}
